import { Settings, ShieldCheck } from "lucide-react";
import { SettingsDangerZone } from "@/components/dashboard/settings-danger-zone";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-10">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
          <Settings className="size-3.5" aria-hidden="true" />
          <span>Account Controls</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
          Workspace Settings
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
          Clear this browser’s local processing data or permanently delete your Bright CRM account.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
        <p>
          Your original files are not stored by Bright CRM. Account deletion only removes account metadata and any cleaned Analytics data you explicitly saved.
        </p>
      </div>

      <SettingsDangerZone />
    </div>
  );
}
