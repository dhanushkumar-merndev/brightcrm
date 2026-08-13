import { randomBytes } from "node:crypto";
import { exportReservationSchema } from "@/domain/exports/security";
import { apiContext, json, parseBody, safeFailure } from "@/lib/api";
import { requireIdempotency } from "@/lib/idempotency";
import { createServiceSupabaseClient } from "@/infrastructure/supabase/server";

type UsageSnapshot = {
  exportRows?: number | null;
  usedRows?: number | null;
};

type ReservationBody = {
  reused?: boolean;
  permit?: string;
  expiresAt?: string;
  remaining?: number | null;
};

function usedRows(value: UsageSnapshot | null | undefined) {
  return Math.max(0, Number(value?.usedRows ?? 0));
}

async function repairCurrentCycleReservation(input: {
  userId: string;
  rowCount: number;
  exportFingerprint: string;
  format: "csv" | "xlsx";
  idempotencyKey: string;
  beforeUsage: UsageSnapshot | null;
}) {
  const service = createServiceSupabaseClient();
  if (!service) return;

  const now = new Date();
  const { data: selectedCycle, error: cycleError } = await service
    .from("usage_cycles")
    .select("id, exported_rows")
    .eq("user_id", input.userId)
    .gt("cycle_end", now.toISOString())
    .order("cycle_start", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (cycleError) throw cycleError;
  let cycle = selectedCycle;

  if (!cycle) {
    const { data, error } = await service
      .from("usage_cycles")
      .insert({
        user_id: input.userId,
        cycle_start: now.toISOString(),
        cycle_end: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select("id, exported_rows")
      .single();
    if (error) throw error;
    cycle = data;
  }

  const { data: existingByIdempotency, error: idempotencyError } = await service
    .from("export_reservations")
    .select("id, row_count")
    .eq("user_id", input.userId)
    .eq("usage_cycle_id", cycle.id)
    .eq("idempotency_key", input.idempotencyKey)
    .maybeSingle();
  if (idempotencyError) throw idempotencyError;

  const { data: existingByFingerprint, error: fingerprintError } = await service
    .from("export_reservations")
    .select("id, row_count")
    .eq("user_id", input.userId)
    .eq("usage_cycle_id", cycle.id)
    .eq("export_fingerprint", input.exportFingerprint)
    .eq("export_format", input.format)
    .maybeSingle();
  if (fingerprintError) throw fingerprintError;

  const existing = existingByIdempotency ?? existingByFingerprint;
  const currentExportedRows = Math.max(0, Number(cycle.exported_rows ?? 0));
  const exportRows = input.beforeUsage?.exportRows;
  if (existing) {
    const repairedRows = Math.max(currentExportedRows, Number(existing.row_count ?? 0));
    if (repairedRows > currentExportedRows) {
      const { error } = await service.from("usage_cycles").update({ exported_rows: repairedRows }).eq("id", cycle.id);
      if (error) throw error;
    }
    return;
  }

  if (typeof exportRows === "number" && currentExportedRows + input.rowCount > exportRows) return;

  const { error: insertError } = await service.from("export_reservations").insert({
    user_id: input.userId,
    usage_cycle_id: cycle.id,
    row_count: input.rowCount,
    export_fingerprint: input.exportFingerprint,
    export_format: input.format,
    idempotency_key: input.idempotencyKey,
    permit_token: randomBytes(32).toString("hex"),
    permit_expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });
  if (insertError && insertError.code !== "23505") throw insertError;

  const { error: updateError } = await service
    .from("usage_cycles")
    .update({ exported_rows: currentExportedRows + input.rowCount })
    .eq("id", cycle.id);
  if (updateError) throw updateError;
}

export async function POST(request: Request) {
  const context = await apiContext("export_reservation");
  if ("error" in context) return context.error;

  const idempotency = requireIdempotency(request, context.requestId);
  if ("error" in idempotency) return idempotency.error;

  try {
    const input = await parseBody(request, exportReservationSchema);
    const { data: beforeUsage, error: beforeUsageError } = await context.supabase.rpc("get_my_entitlements");
    if (beforeUsageError) throw beforeUsageError;

    const { data: reservation, error } = await context.supabase.rpc("reserve_export_rows", {
      p_row_count: input.rowCount,
      p_fingerprint: input.exportFingerprint,
      p_format: input.format,
      p_idempotency_key: idempotency.key,
    });

    if (error) {
      if (error.code === "P0001") {
        return json({ error: { code: "ALLOWANCE_EXCEEDED", message: "This export exceeds the remaining allowance.", requestId: context.requestId } }, 402);
      }
      throw error;
    }

    const { data: initialUsage, error: usageError } = await context.supabase.rpc("get_my_entitlements");
    if (usageError) throw usageError;
    let usage = initialUsage;

    const typedReservation = reservation as ReservationBody;
    if (usedRows(usage as UsageSnapshot | null) <= usedRows(beforeUsage as UsageSnapshot | null)) {
      await repairCurrentCycleReservation({
        userId: context.user.id,
        rowCount: input.rowCount,
        exportFingerprint: input.exportFingerprint,
        format: input.format,
        idempotencyKey: idempotency.key,
        beforeUsage: beforeUsage as UsageSnapshot | null,
      });
      const repaired = await context.supabase.rpc("get_my_entitlements");
      if (repaired.error) throw repaired.error;
      usage = repaired.data;
    }

    return json({ ...typedReservation, usage }, 201);
  } catch (error) {
    return safeFailure(error, context.requestId);
  }
}
