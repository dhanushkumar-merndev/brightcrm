import type { Template } from "./schema";

export const DEFAULT_TEMPLATE: Template = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Bright CRM default",
  ownerId: null,
  isDefault: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  columns: [
    { id: "00000000-0000-4000-8000-000000000011", key: "name", label: "Customer name", type: "text", required: true, position: 0, formattingCodes: ["h"], aliases: ["customer name", "full name", "contact name"], dedupeEligible: false },
    { id: "00000000-0000-4000-8000-000000000012", key: "mobile", label: "Mobile", type: "phone", required: true, position: 1, formattingCodes: ["d", "e"], aliases: ["mobile number", "phone", "contact number"], dedupeEligible: true },
    { id: "00000000-0000-4000-8000-000000000013", key: "email", label: "Email", type: "email", required: false, position: 2, formattingCodes: ["g"], aliases: ["email address", "email id"], dedupeEligible: true },
    { id: "00000000-0000-4000-8000-000000000014", key: "created_at", label: "Created date", type: "date", required: false, position: 3, formattingCodes: ["p"], aliases: ["lead created date", "created on"], dedupeEligible: false },
    { id: "00000000-0000-4000-8000-000000000015", key: "source", label: "Source", type: "text", required: false, position: 4, formattingCodes: ["h"], aliases: ["lead source", "source platform", "platform", "channel", "ad platform", "social platform", "facebook", "fb", "instagram", "insta", "website", "referral"], dedupeEligible: false },
    { id: "00000000-0000-4000-8000-000000000016", key: "notes", label: "Notes", type: "text", required: false, position: 5, formattingCodes: [], aliases: ["remarks", "comment"], dedupeEligible: false },
  ],
};
