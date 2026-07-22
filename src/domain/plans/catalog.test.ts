import { PLAN_CATALOG, PRICING_DISCLAIMER, planCodeSchema, remainingRows } from "./catalog";
describe("plan catalog", () => {
  it("contains exact allowances", () => { expect(PLAN_CATALOG.free.exportedRows).toBe(100); expect(PLAN_CATALOG.community_boost.exportedRows).toBe(1_000); expect(PLAN_CATALOG.starter.exportedRows).toBe(10_000); expect(PLAN_CATALOG.business.exportedRows).toBe(1_000_000); expect(PLAN_CATALOG.analytics_custom.exportedRows).toBeNull(); });
  it("computes remaining allowance", () => { expect(remainingRows("free", 40)).toBe(60); expect(remainingRows("free", 120)).toBe(0); expect(remainingRows("free", -1)).toBe(100); expect(remainingRows("analytics_custom", 1000)).toBeNull(); });
  it("validates codes and required wording", () => { expect(planCodeSchema.parse("starter")).toBe("starter"); expect(() => planCodeSchema.parse("fake")).toThrow(); expect(PRICING_DISCLAIMER).toContain("device capacity"); });
});
