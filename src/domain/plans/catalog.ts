import { z } from "zod";

export const planCodeSchema = z.enum(["free", "community_boost", "starter", "business", "analytics_custom"]);
export type PlanCode = z.infer<typeof planCodeSchema>;

export interface PlanDefinition {
  code: PlanCode;
  name: string;
  monthlyPrice: number;
  annualPrice: number | null;
  exportedRows: number | null;
  customTemplates: number;
  aiMappings: number;
  ads: "standard" | "light" | "none";
  analyticsStorage: boolean;
  badge?: string;
}

export const PLAN_CATALOG = {
  free: { code: "free", name: "Free", monthlyPrice: 0, annualPrice: null, exportedRows: 100, customTemplates: 1, aiMappings: 10, ads: "standard", analyticsStorage: false, badge: undefined },
  community_boost: { code: "community_boost", name: "Community Boost", monthlyPrice: 0, annualPrice: null, exportedRows: 1_000, customTemplates: 1, aiMappings: 25, ads: "standard", analyticsStorage: false, badge: undefined },
  starter: { code: "starter", name: "Starter", monthlyPrice: 99, annualPrice: 990, exportedRows: 10_000, customTemplates: 10, aiMappings: 100, ads: "light", analyticsStorage: false, badge: "Best for small teams" },
  business: { code: "business", name: "Business", monthlyPrice: 499, annualPrice: 4_990, exportedRows: 1_000_000, customTemplates: 50, aiMappings: 500, ads: "none", analyticsStorage: false, badge: "Most Popular" },
  analytics_custom: { code: "analytics_custom", name: "Analytics Custom", monthlyPrice: 999, annualPrice: 9_990, exportedRows: null, customTemplates: 100, aiMappings: 2_000, ads: "none", analyticsStorage: true, badge: undefined },
} as const satisfies Record<PlanCode, PlanDefinition>;

export const PRICING_DISCLAIMER = "No fixed file-row limit. File processing depends on format and available device capacity. Monthly export allowances apply.";

export function remainingRows(code: PlanCode, used: number): number | null {
  const limit = PLAN_CATALOG[code].exportedRows;
  return limit === null ? null : Math.max(0, limit - Math.max(0, used));
}
