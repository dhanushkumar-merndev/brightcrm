import { formatCell } from "./formatting";

describe("formatting registry", () => {
  const now = new Date("2026-07-22T08:09:10.000Z");
  test.each([
    ["f", "hello", "HELLO"], ["g", "HELLO", "hello"], ["h", "dEEPIKA r", "Deepika R"],
    ["d", "+91 98765-43210", "9876543210"], ["e", "9876543210", "+919876543210"], ["e", "+919876543210", "+919876543210"],
    ["i", "abc -42.7", "-42"], ["j", "2026-07-22", "20260722"], ["u", "lead_source", "leadsource"], ["x", "a.b.c", "abc"],
    ["p", "2026-07-22", "22 Jul 2026"], ["0", "anything", ""],
  ])("applies %s", (code, input, output) => expect(formatCell(input, [code], { now }).value).toBe(output));
  it("uses deterministic date and time contexts", () => {
    expect(formatCell("ignored", ["a"], { now }).value).toBe("2026-07-22");
    expect(formatCell("2026-07-22T08:09:10Z", ["b"], { now }).value).toMatch(/^13:39$/);
    expect(formatCell("2026-07-22T08:09:10Z", ["c"], { now }).value).toMatch(/^13:39:10$/);
    expect(formatCell("bad", ["n"], { now }).value).toBe("bad");
    expect(formatCell("2026-07-22T08:09:10Z", ["n"], { now }).value).toContain("22/7/2026");
  });
  it("handles dictionary lookup and defaults", () => {
    expect(formatCell("BLR", ["k"], { dictionary: { BLR: "Bengaluru" } }).value).toBe("Bengaluru");
    expect(formatCell("X", ["k"], { dictionary: { BLR: "Bengaluru" } }).value).toBe("X");
    expect(formatCell("X", ["q"], { dictionary: { "**default**": "Other" } }).value).toBe("Other");
    expect(formatCell("X", ["q"]).value).toBe("X");
  });
  it("keeps alignment separate and respects configured order", () => {
    expect(formatCell("hello_world", ["u", "f", "z"])).toEqual({ value: "HELLOWORLD", alignment: "center" });
    expect(formatCell("x", ["l", "r"])).toEqual({ value: "x", alignment: "right" });
    expect(formatCell("x", ["l"])).toEqual({ value: "x", alignment: "left" });
  });
  it("handles null, numbers, booleans, dates, and malformed dates", () => {
    expect(formatCell(null, [])).toEqual({ value: "" });
    expect(formatCell(undefined, [])).toEqual({ value: "" });
    expect(formatCell(42, [])).toEqual({ value: "42" });
    expect(formatCell(true, [])).toEqual({ value: "true" });
    expect(formatCell(now, []).value).toBe(now.toISOString());
    expect(formatCell("not-a-date", ["p"]).value).toBe("not-a-date");
    expect(formatCell("", ["e"]).value).toBe("");
    expect(formatCell("letters", ["i"]).value).toBe("");
    expect(formatCell("", ["b"], { now }).value).toBe("13:39");
  });
  it("rejects unknown codes", () => expect(() => formatCell("x", ["unknown"])).toThrow());
});
