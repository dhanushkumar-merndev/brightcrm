import { containsForbiddenPersonalFields, maskSample, normalizeHeader, SAFE_SAMPLE_PATTERN } from "./masking";
describe("safe AI masking", () => {
  it("normalizes headers", () => expect(normalizeHeader("  Mobile_Number!! ")).toBe("mobile number"));
  test.each([
    ["", "BLANK"], ["person@gmail.com", "EMAIL_PROVIDER_GMAIL"], ["a@---.com", "EMAIL_PROVIDER_OTHER"], ["9876543210", "PHONE_10_DIGITS"], ["2026-07-22", "DATE_ISO"], ["42", "NUMBER_INTEGER"], ["42.5", "NUMBER_DECIMAL"], ["yes", "BOOLEAN_TEXT"], ["Deepika R", "PERSON_NAME"], ["long text with many many many words", "TEXT_PATTERN"],
  ])("masks %s", (input, expected) => { const result = maskSample(input); expect(result).toBe(expected); expect(result).toMatch(SAFE_SAMPLE_PATTERN); });
  it("detects forbidden nested fields", () => { expect(containsForbiddenPersonalFields({ safe: [{ mobile: "x" }] })).toBe(true); expect(containsForbiddenPersonalFields({ columns: [{ header: "safe" }] })).toBe(false); expect(containsForbiddenPersonalFields(null)).toBe(false); });
});
