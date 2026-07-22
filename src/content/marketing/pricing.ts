export const PRICING_CONTENT = {
  hero: {
    badge: "Your Files Stay Private",
    title: "Simple pricing with clear export allowances",
    subtitle: "Process spreadsheets privately. Your original file is never saved, and monthly usage only applies when you reserve rows for completed exports.",
    disclaimer: "No fixed file-row limit. File processing depends on format and available device capacity. Monthly export allowances apply.",
  },
  billingToggle: {
    monthly: "Monthly billing",
    annual: "Annual billing",
    savingsBadge: "Save ~17%",
  },
  plans: {
    free: {
      tagline: "Ideal for testing workflows and small file conversions.",
      cta: "Start Free",
      highlight: false,
    },
    starter: {
      tagline: "Great for solo professionals & small growth teams.",
      cta: "Choose Starter",
      highlight: false,
    },
    business: {
      tagline: "Built for high-volume CRM data cleanup operations.",
      cta: "Choose Business",
      highlight: true,
    },
    analytics_custom: {
      tagline: "For teams requiring persistent cleaned-data analytics storage.",
      cta: "Choose Analytics Custom",
      highlight: false,
    },
  },
  communityBoost: {
    title: "Community Boost is a Free unlock",
    badge: "1,000 Rows Free",
    description: "A transparent supporter claim unlocks 1,000 exported rows and 25 AI mappings per cycle on the Free plan. No password, cookie, token, screenshot, or private proof.",
    cta: "Claim Boost",
  },
  analyticsStorage: {
    title: "Analytics Custom Cloud Storage Details",
    description: "Analytics Custom includes 100,000 active cleaned rows and 1 GB of storage for cleaned-row data and derived indexes. Additional active rows cost ₹49 per 10,000 per billing cycle, up to 20,00,000 self-serve rows. Higher volume workloads undergo a capacity review.",
  },
  featureMatrix: {
    title: "Detailed Plan Comparison",
    subtitle: "Compare features across all Bright CRM tiers to choose the right fit for your workspace.",
    categories: [
      {
        name: "Processing & Export Limits",
        features: [
          { name: "Monthly Exported Rows Allowance", key: "exportedRows", free: "100 rows", starter: "10,000 rows", business: "1,000,000 rows", analytics: "Unlimited (fair use)" },
          { name: "Private File Processing & Inspection", key: "localProcessing", free: "Unlimited", starter: "Unlimited", business: "Unlimited", analytics: "Unlimited" },
          { name: "Supported Formats (CSV, TSV, XLSX, ODS)", key: "formats", free: "All formats", starter: "All formats", business: "All formats", analytics: "All formats" },
          { name: "Memory Adaptive Batching", key: "adaptiveBatching", free: "Yes", starter: "Yes", business: "Yes", analytics: "Yes" },
        ],
      },
      {
        name: "Templates & AI Assistance",
        features: [
          { name: "Default CRM Template", key: "defaultTemplate", free: "Included", starter: "Included", business: "Included", analytics: "Included" },
          { name: "Custom CRM Templates", key: "customTemplates", free: "1 template", starter: "10 templates", business: "50 templates", analytics: "100 templates" },
          { name: "AI Column Mapping Suggestions", key: "aiMappings", free: "10 / month", starter: "100 / month", business: "500 / month", analytics: "2,000 / month" },
          { name: "Formatting Registry Codes (20+ Rules)", key: "formattingCodes", free: "All codes", starter: "All codes", business: "All codes", analytics: "All codes" },
        ],
      },
      {
        name: "Privacy, Storage & Experience",
        features: [
          { name: "Privacy Guarantee", key: "privacy", free: "100% Private", starter: "100% Private", business: "100% Private", analytics: "100% Private" },
          { name: "Cleaned-Row Cloud Storage", key: "storage", free: "No (Data not stored)", starter: "No (Data not stored)", business: "No (Data not stored)", analytics: "Yes (Explicit opt-in)" },
          { name: "Ad Experience", key: "ads", free: "Standard family-safe", starter: "Light family-safe", business: "No ads", analytics: "No ads" },
        ],
      },
    ],
  },
} as const;
