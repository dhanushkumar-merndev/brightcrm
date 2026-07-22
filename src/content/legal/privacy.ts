export const privacyContent = {
  title: "Privacy Policy",
  updated: "22 July 2026",
  sections: [
    ["The short version", "Your files stay private. Your original file is never saved. Your uploaded data is not stored. Only cleaned Analytics data is saved when you explicitly choose Save to Analytics."],
    ["Local spreadsheet processing", "Supported files are read, mapped, cleaned, validated, deduplicated, previewed, and exported on your device. Temporary recovery data stays on that device and expires after 24 hours."],
    ["Account and billing data", "We store the minimum account, subscription, entitlement, usage-count, template, and payment-status data needed to operate Bright CRM. We do not place spreadsheet values in logs or payment metadata."],
    ["AI mapping", "Optional AI mapping uses normalized header names, primitive types, masked sample patterns, destination schema, and safe hints. Full rows, original file names, notes, and unmasked personal values are forbidden."],
    ["Analytics Custom", "Analytics Custom is the only plan that can store cleaned rows. Storage begins only after you choose Save to Analytics, review the expected charge, and confirm. Dataset deletion is permanent."],
    ["Your choices", "You may process manually without AI, decline Community Boost, cancel paid renewals, and delete eligible stored Analytics datasets."],
  ],
} as const;
