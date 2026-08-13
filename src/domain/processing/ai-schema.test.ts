import { aiMappingRequestSchema, validateAiSuggestions } from "./ai-schema";
const request = { columns: [{ header: "mobile number", inferredType: "text", samples: ["PHONE_10_DIGITS"], aliasHints: ["mobile"] }], destinationFields: [{ key: "mobile", label: "Mobile", type: "phone", required: true }] };
describe("AI boundary", () => {
  it("accepts masked schema metadata", () => expect(aiMappingRequestSchema.parse(request)).toEqual(request));
  it("rejects unmasked values, unknown keys, and too many samples", () => {
    expect(() => aiMappingRequestSchema.parse({ ...request, columns: [{ ...request.columns[0], samples: ["9876543210"] }] })).toThrow();
    expect(() => aiMappingRequestSchema.parse({ ...request, fileName: "private.csv" })).toThrow();
    expect(() => aiMappingRequestSchema.parse({ ...request, columns: [{ ...request.columns[0], samples: ["BLANK", "BLANK", "BLANK", "BLANK"] }] })).toThrow();
  });
  it("validates provider mappings", () => {
    expect(validateAiSuggestions([{ sourceHeader: "mobile number", destinationKey: "mobile", confidence: .9, manualReview: false }], ["mobile"], .72, ["mobile number"])).toHaveLength(1);
    expect(() => validateAiSuggestions([{ sourceHeader: "invented", destinationKey: "mobile", confidence: .9, manualReview: false }], ["mobile"], .72, ["mobile number"])).toThrow("source");
    expect(() => validateAiSuggestions([{ sourceHeader: "x", destinationKey: "unknown", confidence: .9, manualReview: false }], ["mobile"])).toThrow("Unknown");
    expect(() => validateAiSuggestions([{ sourceHeader: "a", destinationKey: "mobile", confidence: .9, manualReview: false }, { sourceHeader: "b", destinationKey: "mobile", confidence: .9, manualReview: false }], ["mobile"])).toThrow("Duplicate");
    expect(() => validateAiSuggestions([{ sourceHeader: "a", destinationKey: "mobile", confidence: .9, manualReview: false }, { sourceHeader: "a", destinationKey: "email", confidence: .9, manualReview: false }], ["mobile", "email"])).toThrow("source");
    expect(() => validateAiSuggestions([{ sourceHeader: "x", destinationKey: "mobile", confidence: .2, manualReview: false }], ["mobile"])).toThrow("manual review");
    expect(validateAiSuggestions([{ sourceHeader: "x", destinationKey: "mobile", confidence: .2, manualReview: true }], ["mobile"])).toHaveLength(1);
  });
});
