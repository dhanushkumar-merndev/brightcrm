import { analyticsBatchSchema, datasetCreateSchema, estimateAnalyticsOverage, retentionSchema } from "./schema";
describe("Analytics storage boundary", () => {
  it("requires explicit consent", () => { const input = { name: "Leads", templateId: crypto.randomUUID(), rowCount: 100_001, estimatedBytes: 1000, explicitConsent: true }; expect(datasetCreateSchema.parse(input)).toEqual(input); expect(() => datasetCreateSchema.parse({ ...input, explicitConsent: false })).toThrow(); });
  it("estimates overage by complete blocks", () => { expect(estimateAnalyticsOverage(100_000)).toBe(0); expect(estimateAnalyticsOverage(100_001)).toBe(49); expect(estimateAnalyticsOverage(120_000)).toBe(98); });
  it("validates cleaned row batches", () => { const row = { rowNumber: 1, normalizedPhoneHash: "a".repeat(64), rowPayload: { name: "Masked approved clean value", count: 2, active: true, empty: null }, payloadBytes: 40 }; expect(analyticsBatchSchema.parse({ batchIndex: 0, rows: [row] })).toBeTruthy(); expect(() => analyticsBatchSchema.parse({ batchIndex: -1, rows: [] })).toThrow(); });
  it("bounds retention", () => { expect(retentionSchema.parse({ retentionDays: 365 })).toBeTruthy(); expect(() => retentionSchema.parse({ retentionDays: 0 })).toThrow(); });
});
