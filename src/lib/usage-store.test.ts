import { formatRowsLeft, useUsageStore } from "./usage-store";

describe("usage store", () => {
  beforeEach(() => useUsageStore.getState().reset());

  it("hydrates remaining export rows from entitlements", () => {
    useUsageStore.getState().hydrate({ exportRows: 100, usedRows: 20, cycleEnd: "2026-08-21T00:00:00Z" });

    expect(useUsageStore.getState().remainingRows).toBe(80);
    expect(formatRowsLeft(useUsageStore.getState().remainingRows)).toBe("80 rows left");
  });

  it("applies the actual reserved good row count instead of the plan quota", () => {
    useUsageStore.getState().hydrate({ exportRows: 100, usedRows: 0 });
    useUsageStore.getState().applyReservation({ rowCount: 15, remaining: 85, reused: false });

    expect(useUsageStore.getState().usedRows).toBe(15);
    expect(useUsageStore.getState().remainingRows).toBe(85);
  });

  it("does not double-count reused reservations", () => {
    useUsageStore.getState().hydrate({ exportRows: 100, usedRows: 15 });
    useUsageStore.getState().applyReservation({ rowCount: 15, remaining: null, reused: true });

    expect(useUsageStore.getState().usedRows).toBe(15);
    expect(useUsageStore.getState().remainingRows).toBe(85);
  });
});
