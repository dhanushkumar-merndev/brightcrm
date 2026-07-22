import { buildSafeInspectionMetadata } from "./inspection-metadata";

describe("safe inspection metadata", () => {
  it("uses only the first five rows and returns masked patterns", () => {
    const metadata = buildSafeInspectionMetadata(
      ["Customer Email", "Mobile", "Created"],
      [
        ["person@gmail.com", "9876543210", "2026-07-22"],
        ["other@outlook.com", "+91 98765 43210", "2026-07-23"],
        ["third@gmail.com", "08012345678", "2026-07-24"],
        ["", "", ""],
        ["fourth@example.org", "1234567", "2026-07-25"],
        ["must-not-be-read@private.test", "999999999999999999", "not-a-date"],
      ],
    );

    expect(metadata.headers).toEqual(["Customer Email", "Mobile", "Created"]);
    expect(metadata.aiColumns[0]).toEqual({
      header: "customer email",
      inferredType: "text",
      samples: ["EMAIL_PROVIDER_GMAIL", "EMAIL_PROVIDER_OUTLOOK", "BLANK"],
    });
    expect(metadata.aiColumns[2].inferredType).toBe("date");
    expect(JSON.stringify(metadata)).not.toContain("person@gmail.com");
    expect(JSON.stringify(metadata)).not.toContain("must-not-be-read");
  });

  it("preserves source indexes when blank headers are skipped", () => {
    const metadata = buildSafeInspectionMetadata(["Name", "", "Amount"], [["Deepika R", "ignored", 42]]);
    expect(metadata.headers).toEqual(["Name", "Amount"]);
    expect(metadata.aiColumns[1]).toMatchObject({ header: "amount", inferredType: "number", samples: ["NUMBER_INTEGER"] });
  });
});
