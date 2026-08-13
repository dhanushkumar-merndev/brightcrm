import { z } from "zod";
import { createServiceSupabaseClient } from "@/infrastructure/supabase/server";
import { apiContext, apiError, json, parseBody, safeFailure } from "@/lib/api";
import { requireIdempotency } from "@/lib/idempotency";

const deleteAccountSchema = z.object({
  confirmation: z.literal("DELETE"),
}).strict();

async function assertDeleted(error: unknown) {
  if (error) throw error;
}

export async function DELETE(request: Request) {
  const context = await apiContext("delete_account");
  if ("error" in context) return context.error;

  const idempotency = requireIdempotency(request, context.requestId);
  if ("error" in idempotency) return idempotency.error;

  try {
    await parseBody(request, deleteAccountSchema);
    const service = createServiceSupabaseClient();
    if (!service) return apiError(503, "SERVICE_NOT_CONFIGURED", "Account deletion is not configured.", context.requestId);

    const userId = context.user.id;

    await assertDeleted((await service.from("analytics_datasets").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("template_aliases").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("template_format_versions").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("templates").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("payment_orders").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("export_reservations").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("usage_cycles").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("community_boost_claims").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("social_links").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("subscriptions").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("product_events").delete().eq("user_id", userId)).error);
    await assertDeleted((await service.from("admin_audit_log").delete().eq("actor_id", userId)).error);
    await assertDeleted((await service.from("profiles").delete().eq("id", userId)).error);

    const { error } = await service.auth.admin.deleteUser(userId);
    if (error) throw error;

    return json({ deleted: true, idempotencyKey: idempotency.key });
  } catch (error) {
    return safeFailure(error, context.requestId);
  }
}
