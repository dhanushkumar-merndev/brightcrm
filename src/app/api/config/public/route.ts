import { json } from "@/lib/api";
import { PLAN_CATALOG, PRICING_DISCLAIMER } from "@/domain/plans/catalog";
export function GET() { return json({ plans: PLAN_CATALOG, pricingDisclaimer: PRICING_DISCLAIMER, supportedFormats: ["csv", "tsv", "txt", "xlsx", "xls", "ods"], analytics: { includedRows: 100_000, includedBytes: 1_000_000_000, additionalBlockRows: 10_000, additionalBlockPrice: 49, selfServeMaximumRows: 2_000_000 } }); }
