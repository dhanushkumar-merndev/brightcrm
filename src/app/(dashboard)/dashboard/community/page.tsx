import { HeartHandshake } from "lucide-react";
import { CommunityClaim } from "@/components/dashboard/community-claim";

export default function CommunityPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8 pb-10">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary shadow-xs">
          <HeartHandshake className="size-3.5" aria-hidden="true" />
          <span>One Claim Per Google Account</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
          Community Boost
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
          Upgrade your Free plan allowance from 100 to 1,000 exported rows left. The base Free plan remains usable regardless of boost state.
        </p>
      </div>

      <CommunityClaim />
    </div>
  );
}
