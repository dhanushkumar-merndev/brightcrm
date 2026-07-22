import Image from "next/image";
import { cn } from "@/lib/utils";

export function Brand({ compact = false, className }: { compact?: boolean; className?: string }) {
  return <span className={cn("inline-flex items-center gap-2.5 font-extrabold tracking-tight", className)}>
    <Image src="/brand/bright-crm-mark.png" width={36} height={36} alt="" priority className="size-9 object-contain" />
    {!compact && <span>Bright <span className="text-primary">CRM</span></span>}
  </span>;
}
