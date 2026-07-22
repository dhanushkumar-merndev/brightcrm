import { Bot, CloudCog, Download, Gauge, History, LayoutTemplate, ListChecks, Merge, MonitorSmartphone, ShieldCheck, Sparkles, Wand2 } from "lucide-react";

export const featureContent = {
  title: "A careful path from source file to clean CRM data",
  intro: "Bright CRM keeps the heavy work close to you, gives you control over every mapping, and makes recurring cleanup reusable.",
  items: [
    ["Private local processing", "Reading, cleaning, previewing and exporting happen on your device.", ShieldCheck],
    ["AI mapping", "AI receives masked patterns and schema metadata only. You approve each suggestion.", Bot],
    ["Reusable templates", "Create stable column structures with editable formatting and mapping preferences.", LayoutTemplate],
    ["Formatting registry", "Compose predictable uppercase, dates, phones, dictionary lookups and alignment rules.", Wand2],
    ["Validation and classification", "Separate good, missing, skipped and duplicate records without changing the source.", ListChecks],
    ["Duplicate detection", "Choose normalized phone, email or combined keys.", Merge],
    ["Adaptive processing", "Batch sizes adjust to device conditions and observed responsiveness.", Gauge],
    ["Pause and recovery", "Large local jobs use temporary checkpoints that expire automatically.", History],
    ["Local CSV/XLSX export", "The finished export is built locally after a safe row-count reservation.", Download],
    ["Usage visibility", "Know what has counted toward your current 30-day export allowance.", Sparkles],
    ["Optional Analytics", "Eligible users can explicitly approve cleaned rows for cloud Analytics storage.", CloudCog],
    ["Mobile and desktop parity", "Core mapping, review, and export workflows remain available on smaller screens.", MonitorSmartphone],
  ],
} as const;
