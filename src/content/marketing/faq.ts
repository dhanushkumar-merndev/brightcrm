export interface FaqItem {
  id: string;
  category: "privacy" | "billing" | "ai" | "templates" | "analytics";
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: "privacy" | "billing" | "ai" | "templates" | "analytics";
  name: string;
  description: string;
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  { id: "privacy", name: "Privacy & Safety", description: "How original files, data inspection, and account privacy work." },
  { id: "billing", name: "Plans & Billing", description: "Monthly export allowances, Community Boost, and plan renewals." },
  { id: "ai", name: "AI Column Mapping", description: "What data AI receives, privacy masking, and manual mapping." },
  { id: "templates", name: "Templates & Formatting", description: "Creating custom templates, formatting registry codes, and rules." },
  { id: "analytics", name: "Analytics & Cloud Storage", description: "Explicit cloud storage confirmation, row limits, and data deletion." },
] as const;

export const CATEGORIZED_FAQS: readonly FaqItem[] = [
  // Privacy & Safety
  {
    id: "original-file-upload",
    category: "privacy",
    question: "Is my original spreadsheet uploaded?",
    answer: "No. Your original file is never saved. Supported files stay private, and cleaning workflows are executed with privacy protections.",
  },
  {
    id: "google-login",
    category: "privacy",
    question: "How does Google login work?",
    answer: "Bright CRM starts Google OAuth through Supabase. Google controls the account chooser and Bright CRM never asks for or sees your Google password.",
  },
  {
    id: "file-formats-supported",
    category: "privacy",
    question: "Which formats are supported?",
    answer: "CSV, TSV, delimited TXT, XLSX, XLS, and ODS are supported. Safe archive support may be enabled for approved configurations.",
  },
  {
    id: "large-file-mobile",
    category: "privacy",
    question: "Why can a large file fail on mobile devices?",
    answer: "File formats and available device memory differ. Bright CRM adapts its processing batches, but a device may still need a smaller sheet, split file, CSV conversion, or a desktop browser.",
  },

  // Plans & Billing
  {
    id: "monthly-usage-rules",
    category: "billing",
    question: "What counts toward monthly usage?",
    answer: "Only rows successfully reserved for a completed export count. Inspection, previews, blank rows, and an identical re-download do not count again.",
  },
  {
    id: "inspect-large-files",
    category: "billing",
    question: "Can I inspect a file larger than my plan allowance?",
    answer: "Yes. Export allowances apply when you export, not when you inspect or prepare a file.",
  },
  {
    id: "community-boost-claim",
    category: "billing",
    question: "What is Community Boost?",
    answer: "It is a transparent, one-time supporter claim that increases the Free export allowance to 1,000 rows per cycle. No social password or private proof is requested.",
  },
  {
    id: "exhausted-usage",
    category: "billing",
    question: "What happens when usage is exhausted?",
    answer: "You can wait for the next billing cycle, reduce the selected export, or choose a higher allowance. You can still inspect and prepare data privately.",
  },
  {
    id: "plan-cancellation",
    category: "billing",
    question: "Can a paid plan be cancelled?",
    answer: "Yes. Cancellation stops auto-renewal; access continues according to the billing terms shown during purchase.",
  },

  // AI Column Mapping
  {
    id: "ai-payload-privacy",
    category: "ai",
    question: "What does AI receive during column mapping?",
    answer: "Normalized headers, basic inferred types, masked sample patterns, destination field definitions, and safe alias hints. It never receives full files or unmasked rows.",
  },
  {
    id: "manual-mapping-option",
    category: "ai",
    question: "Can I map columns manually?",
    answer: "Always. Manual mapping remains available when AI is unavailable, out of quota, offline, uncertain, or simply not preferred.",
  },

  // Templates & Formatting
  {
    id: "templates-explained",
    category: "templates",
    question: "What are templates?",
    answer: "Templates describe the destination columns and cleanup preferences you reuse. Structure becomes permanent after creation; duplicate a template when structure must change.",
  },

  // Analytics & Cloud Storage
  {
    id: "analytics-storage-optin",
    category: "analytics",
    question: "Can cleaned data be stored in the cloud?",
    answer: "Only Analytics Custom can store cleaned rows, and only when you explicitly choose Save to Analytics after reviewing row count and estimated cost.",
  },
  {
    id: "analytics-storage-pricing",
    category: "analytics",
    question: "How does Analytics storage billing work?",
    answer: "Analytics Custom includes 100,000 active cleaned rows and 1 GB. Additional active rows are billed in 10,000-row blocks at the displayed cycle rate.",
  },
  {
    id: "analytics-storage-deletion",
    category: "analytics",
    question: "Can stored Analytics data be deleted?",
    answer: "Yes. Deleting a dataset permanently removes its stored rows; the product asks for confirmation and uses an idempotency key.",
  },
] as const;

// Backward-compatible array format for legacy consumers
export const faqs: readonly (readonly [string, string])[] = CATEGORIZED_FAQS.map(
  (item) => [item.question, item.answer] as const
);
