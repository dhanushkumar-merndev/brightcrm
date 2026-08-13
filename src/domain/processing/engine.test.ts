import { DEFAULT_TEMPLATE } from "@/domain/templates/default-template";
import { classifyRows, deterministicMappings, isBlankRow, isValidCalendarDate, normalizeEmail, normalizeIndiaPhone, processRow, transition } from "./engine";

describe("processing engine", () => {
  const mappings = deterministicMappings(["Customer Name", "Mobile Number", "Email Address", "Remarks"], DEFAULT_TEMPLATE.columns);
  it("normalizes aliases deterministically", () => expect(mappings).toEqual([
    { source: "Customer Name", destination: "name" }, { source: "Mobile Number", destination: "mobile" }, { source: "Email Address", destination: "email" }, { source: "Remarks", destination: "notes" },
  ]));
  it("does not treat campaign names as source platform mappings", () => {
    const suggestions = deterministicMappings(["Campaign Name", "Platform", "FB", "Instagram"], DEFAULT_TEMPLATE.columns);
    expect(suggestions).not.toContainEqual({ source: "Campaign Name", destination: "source" });
    expect(suggestions).toContainEqual({ source: "Platform", destination: "source" });
    expect(suggestions).toContainEqual({ source: "FB", destination: "source" });
    expect(suggestions).toContainEqual({ source: "Instagram", destination: "source" });
  });
  it("validates state transitions", () => {
    expect(transition("idle", "inspecting")).toBe("inspecting");
    expect(transition("failed", "processing")).toBe("processing");
    expect(() => transition("idle", "completed")).toThrow("Invalid processing transition");
  });
  test.each([["98765 43210", "+919876543210"], ["09876543210", "+919876543210"], ["919876543210", "+919876543210"], ["123", null]])("normalizes India phone %s", (value, expected) => expect(normalizeIndiaPhone(value)).toBe(expected));
  test.each([[" Test@Example.COM ", "test@example.com"], ["bad@", null]])("normalizes email %s", (value, expected) => expect(normalizeEmail(value)).toBe(expected));
  test.each([["2024-02-29", true], ["2023-02-29", false], ["22-07-2026", false], ["2026-13-01", false]])("validates date %s", (value, expected) => expect(isValidCalendarDate(value)).toBe(expected));
  it("recognizes blank rows", () => { expect(isBlankRow({ a: " ", b: null })).toBe(true); expect(isBlankRow({ a: 0 })).toBe(false); });
  it("classifies good, missing, skipped and duplicate without mutating source", () => {
    const rows = [
      { "Customer Name": " deepika   r ", "Mobile Number": "9876543210", "Email Address": "D@EXAMPLE.COM" },
      { "Customer Name": "Another", "Mobile Number": "9876543210" },
      { "Customer Name": "No Phone", "Mobile Number": "123" },
      { "Customer Name": " ", "Mobile Number": null },
      {},
    ];
    const original = JSON.parse(JSON.stringify(rows));
    const results = classifyRows(rows, mappings, DEFAULT_TEMPLATE.columns, ["mobile"]);
    expect(results.map((row) => row.category)).toEqual(["good", "duplicate", "missing", "skipped", "skipped"]);
    expect(results[0].values).toMatchObject({ name: "Deepika R", mobile: "+919876543210", email: "d@example.com" });
    expect(rows).toEqual(original);
  });
  it("does not mark an empty dedupe key as duplicate", () => {
    const columns = DEFAULT_TEMPLATE.columns.map((column) => ({ ...column, required: false, formattingCodes: [] }));
    const seen = new Set<string>();
    expect(processRow({ x: "value" }, [], columns, seen, ["mobile"]).category).toBe("good");
    expect(processRow({ x: "other" }, [], columns, seen, ["mobile"]).category).toBe("good");
  });
  it("clears malformed typed values and reports missing required fields", () => {
    const emailRequired = DEFAULT_TEMPLATE.columns.map((column) => column.key === "email" ? { ...column, required: true } : column);
    const result = processRow({ "Customer Name": "Test", "Mobile Number": "9876543210", "Email Address": "bad" }, mappings, emailRequired, new Set(), []);
    expect(result.category).toBe("missing");
    expect(result.missingFields).toContain("email");
  });
  it("rejects impossible ISO calendar dates before formatting", () => {
    const columns = [{ ...DEFAULT_TEMPLATE.columns[3], required: true, formattingCodes: [] }];
    const result = processRow({ date: "2023-02-29" }, [{ source: "date", destination: "created_at" }], columns, new Set(), []);
    expect(result.category).toBe("missing");
  });
});
