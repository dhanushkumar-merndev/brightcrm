import { adaptBatchSize, initialBatchSize, PROCESSING_SAFETY } from "./processing-safety";
describe("adaptive batches", () => {
  test.each([[{ mobile: true, memoryGb: 2 }, 250], [{ mobile: true, memoryGb: 4 }, 750], [{ mobile: false, memoryGb: 8, hardwareConcurrency: 8 }, 10_000], [{ mobile: false }, 5_000]])("chooses a conservative initial batch", (profile, expected) => expect(initialBatchSize(profile)).toBe(expected));
  it("adapts within bounds", () => { expect(adaptBatchSize(1000, 200)).toBe(1250); expect(adaptBatchSize(1000, 900)).toBe(1000); expect(adaptBatchSize(1000, 2000)).toBe(500); expect(adaptBatchSize(250, 2000)).toBe(250); expect(adaptBatchSize(20_000, 100)).toBe(20_000); expect(adaptBatchSize(1000, 100, true)).toBe(500); expect(PROCESSING_SAFETY.checkpointTtlMs).toBe(86_400_000); });
});
