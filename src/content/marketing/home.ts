import { FileSearch, WandSparkles, ShieldCheck, Rows3, Download, LayoutTemplate, ScanSearch, Smartphone } from "lucide-react";

export const homeContent = {
  eyebrow: "Private spreadsheet cleaning, made practical",
  headline: "Turn messy spreadsheets into CRM-ready data.",
  supporting: "Map columns with AI, clean your data privately, and export accurate CRM templates in minutes.",
  privacy: [
    "Your files stay private.",
    "Your original file is never saved.",
    "Your uploaded data is not stored.",
    "Exports are created on your device.",
    "Cleaned locally in your browser.",
    "Manual mapping is always available.",
    "Zero cloud storage unless explicitly confirmed.",
  ],
  workflow: [
    { title: "Choose a file", description: "Inspect supported spreadsheets before processing.", icon: FileSearch },
    { title: "Map columns", description: "Use safe AI suggestions or map every field manually.", icon: WandSparkles },
    { title: "Clean privately", description: "Normalize, validate and deduplicate on your device.", icon: ShieldCheck },
    { title: "Review results", description: "See good, missing, skipped and duplicate rows.", icon: Rows3 },
    { title: "Export", description: "Create a clean CSV or XLSX locally.", icon: Download },
  ],
  features: [
    { title: "Reusable templates", description: "Make your CRM format once, then apply it whenever new data arrives.", icon: LayoutTemplate },
    { title: "Careful validation", description: "Find missing fields, malformed emails, phone issues and duplicates before import.", icon: ScanSearch },
    { title: "Works across devices", description: "Adaptive processing starts conservatively and responds to your device capacity.", icon: Smartphone },
  ],
} as const;
