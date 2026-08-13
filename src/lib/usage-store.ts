"use client";

import { create } from "zustand";

export interface UsageSnapshotInput {
  planName?: string | null;
  exportRows?: number | null;
  usedRows?: number | null;
  cycleEnd?: string | null;
}

interface ExportReservationUpdate {
  rowCount: number;
  remaining?: number | null;
  reused?: boolean;
}

interface UsageState {
  planName?: string | null;
  exportRows?: number | null;
  usedRows: number;
  remainingRows?: number | null;
  cycleEnd?: string | null;
  hydrate: (input: UsageSnapshotInput) => void;
  applyReservation: (input: ExportReservationUpdate) => void;
  reset: () => void;
}

function calculateRemaining(exportRows: number | null | undefined, usedRows: number) {
  if (exportRows === null) return null;
  if (typeof exportRows !== "number") return undefined;
  return Math.max(0, exportRows - Math.max(0, usedRows));
}

export function formatRowsLeft(value: number | null | undefined) {
  if (value === null) return "Fair use rows";
  if (typeof value !== "number") return "Rows left";
  return `${value.toLocaleString("en-IN")} rows left`;
}

export async function fetchUsageSnapshot() {
  const response = await fetch("/api/me/entitlements", { cache: "no-store" });
  if (!response.ok) return null;
  return await response.json() as UsageSnapshotInput;
}

export const useUsageStore = create<UsageState>((set) => ({
  exportRows: undefined,
  usedRows: 0,
  remainingRows: undefined,
  cycleEnd: undefined,
  hydrate: (input) => {
    const exportRows = input.exportRows;
    const usedRows = Math.max(0, input.usedRows ?? 0);
    set({
      exportRows,
      planName: input.planName,
      usedRows,
      remainingRows: calculateRemaining(exportRows, usedRows),
      cycleEnd: input.cycleEnd,
    });
  },
  applyReservation: ({ rowCount, remaining, reused }) => {
    set((state) => {
      if (reused) return state;

      if (typeof remaining === "number" || remaining === null) {
        return {
          remainingRows: remaining,
          usedRows: typeof state.exportRows === "number" && typeof remaining === "number"
            ? Math.max(0, state.exportRows - remaining)
            : state.usedRows,
        };
      }

      const usedRows = state.usedRows + Math.max(0, rowCount);
      return {
        usedRows,
        remainingRows: calculateRemaining(state.exportRows, usedRows),
      };
    });
  },
  reset: () => set({ planName: undefined, exportRows: undefined, usedRows: 0, remainingRows: undefined, cycleEnd: undefined }),
}));
