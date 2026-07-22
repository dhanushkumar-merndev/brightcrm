import { createCsv, exportReservationSchema, isValidIdempotencyKey, protectSpreadsheetCell } from "./security";
describe("export security", () => {
  test.each([["=SUM(A1:A2)", "'=SUM(A1:A2)"], ["+cmd", "'+cmd"], ["-2+3", "'-2+3"], ["@link", "'@link"], ["safe", "safe"], [null, ""]])("protects %s", (input, expected) => expect(protectSpreadsheetCell(input)).toBe(expected));
  it("validates reservation metadata only", () => { expect(exportReservationSchema.parse({ rowCount: 10, exportFingerprint: "a".repeat(64), format: "csv" })).toBeTruthy(); expect(() => exportReservationSchema.parse({ rowCount: 0, exportFingerprint: "bad", format: "pdf", rows: [] })).toThrow(); });
  it("validates idempotency keys", () => { expect(isValidIdempotencyKey("12345678-1234-1234-1234-123456789012")).toBe(true); expect(isValidIdempotencyKey("short")).toBe(false); expect(isValidIdempotencyKey(null)).toBe(false); });
  it("creates ordered escaped CSV", () => expect(createCsv(["name", "note"], [{ name: "A", note: 'x"y' }, { name: "=bad", note: null }])).toBe('"name","note"\r\n"A","x""y"\r\n"\'=bad",""'));
});
