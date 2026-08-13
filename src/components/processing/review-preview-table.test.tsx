import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReviewPreviewTable } from "./review-preview-table";
import { DEFAULT_TEMPLATE } from "@/domain/templates/default-template";
import type { ProcessResult } from "@/workers/protocol";

jest.mock("@tanstack/react-virtual", () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getVirtualItems: () => Array.from({ length: count }, (_, index) => ({ index, start: index * 48, size: 48 })),
    getTotalSize: () => count * 48,
  }),
}));

const result: ProcessResult = {
  kind: "PROCESSED",
  counts: { good: 1, missing: 1, skipped: 1, duplicate: 1 },
  preview: [{ name: "Anil" }],
  previewByCategory: {
    good: [{ rowNumber: 1, category: "good", values: { name: "Anil", mobile: "+919999999999" }, missingFields: [] }],
    missing: [{ rowNumber: 2, category: "missing", values: { name: "No Phone" }, missingFields: ["mobile"] }],
    skipped: [{ rowNumber: 3, category: "skipped", values: {}, missingFields: [] }],
    duplicate: [{ rowNumber: 4, category: "duplicate", values: { name: "Copy", mobile: "+919999999999" }, missingFields: [] }],
  },
};

describe("ReviewPreviewTable", () => {
  it("switches between good, missing, skipped and duplicate previews", async () => {
    const user = userEvent.setup();
    render(<ReviewPreviewTable result={result} columns={DEFAULT_TEMPLATE.columns} />);

    expect(screen.getByText("Ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /missing \/ bad/i }));
    expect(screen.getByText("Missing: Mobile")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /skipped/i }));
    expect(screen.getByText("Blank or skipped row")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /duplicate/i }));
    expect(screen.getByText("Duplicate detected")).toBeInTheDocument();
  });
});
