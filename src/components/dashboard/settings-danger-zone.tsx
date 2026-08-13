"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Eraser, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createBrowserSupabaseClient } from "@/infrastructure/supabase/browser";
import { clearLocalDeviceData } from "@/lib/local-job-store";
import { useUsageStore } from "@/lib/usage-store";

export function SettingsDangerZone() {
  const [localStatus, setLocalStatus] = useState<string>();
  const [deleteStatus, setDeleteStatus] = useState<string>();
  const [confirmation, setConfirmation] = useState("");
  const [clearing, setClearing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const resetUsage = useUsageStore((store) => store.reset);

  async function clearLocalData() {
    setClearing(true);
    setLocalStatus(undefined);
    try {
      await clearLocalDeviceData();
      setLocalStatus("Local Bright CRM checkpoints and temporary batches were cleared on this device.");
    } catch {
      setLocalStatus("Local data could not be cleared. Please try again.");
    } finally {
      setClearing(false);
    }
  }

  async function deleteAccount() {
    if (confirmation !== "DELETE") return;
    setDeleting(true);
    setDeleteStatus(undefined);

    try {
      const response = await fetch("/api/me/account", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({ confirmation }),
      });

      if (!response.ok) throw new Error("DELETE_FAILED");

      await clearLocalDeviceData();
      await createBrowserSupabaseClient()?.auth.signOut();
      queryClient.clear();
      resetUsage();
      router.replace("/");
      router.refresh();
    } catch {
      setDeleteStatus("Account deletion could not be completed safely. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="rounded-3xl border border-danger/40 bg-danger/5 p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-4 border-b border-danger/20 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-danger/25 bg-danger/10 text-danger">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-danger">Danger zone</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Use these only when you want to clear this device or permanently remove your Bright CRM account and stored server data.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-danger/30 bg-danger/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-danger">
          Red flag
        </span>
      </div>

      <div className="grid gap-4 pt-5">
        <div className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
                <Eraser className="size-4 text-danger" aria-hidden="true" />
                Clear local device data
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Removes local checkpoints and temporary processing batches from this browser. Your account remains active.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={clearLocalData}
              disabled={clearing}
              className="min-h-11 shrink-0 rounded-xl border-danger/40 px-5 text-xs font-black text-danger hover:bg-danger/10 hover:text-danger"
            >
              {clearing ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Eraser className="size-4" aria-hidden="true" />}
              Clear local data
            </Button>
          </div>
          {localStatus && <p role="status" className="mt-3 text-xs font-bold text-muted-foreground">{localStatus}</p>}
        </div>

        <div className="rounded-2xl border border-danger/40 bg-danger/5 p-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_320px] lg:items-end">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-danger">
                <Trash2 className="size-4" aria-hidden="true" />
                Delete account and server data
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Permanently removes your profile, plan records, export reservations, custom templates, community claim, and any explicitly saved Analytics datasets/rows.
              </p>
              <p className="mt-2 text-xs font-bold text-danger">
                This cannot be undone.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1.5 text-xs font-bold text-foreground">
                <span>Type DELETE to confirm</span>
                <input
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  autoComplete="off"
                  className="h-11 w-full rounded-xl border border-danger/40 bg-card px-3 text-sm font-black tracking-wide text-danger outline-none focus:ring-2 focus:ring-danger/30"
                />
              </label>
              <Button
                type="button"
                onClick={deleteAccount}
                disabled={deleting || confirmation !== "DELETE"}
                className="min-h-11 w-full rounded-xl bg-danger px-5 text-xs font-black text-white hover:bg-danger/90 disabled:opacity-50"
              >
                {deleting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
                Delete account
              </Button>
            </div>
          </div>
          {deleteStatus && <p role="alert" className="mt-3 text-xs font-bold text-danger">{deleteStatus}</p>}
        </div>
      </div>
    </section>
  );
}
