import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const placeholders = {
  "hero-mapping-demo": ["Column mapping preview", "Future mapping interface screenshot"],
  "mapping-editor": ["Mapping editor", "Future mapping editor screenshot"],
  "processing-progress": ["Processing progress", "Future processing progress screenshot"],
  "review-table": ["Review table", "Future clean-row review screenshot"],
  "analytics-dashboard": ["Analytics dashboard", "Future analytics aggregate dashboard screenshot"],
  "mobile-processing": ["Mobile processing", "Future mobile processing screenshot"],
} as const;
export type ScreenshotId = keyof typeof placeholders;

export function ScreenshotPlaceholder({ id, className }: { id: ScreenshotId; className?: string }) {
  const [label, alt] = placeholders[id];
  return <figure data-placeholder-id={id} data-future-path={`/placeholders/${id}.webp`} aria-label={alt} className={cn("surface flex aspect-[16/10] items-center justify-center overflow-hidden bg-muted/50", className)}>
    <div className="text-center text-muted-foreground"><ImageIcon aria-hidden className="mx-auto mb-3 size-7" /><figcaption className="text-sm font-semibold">{label}</figcaption></div>
  </figure>;
}
