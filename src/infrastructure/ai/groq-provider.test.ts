import { GroqMappingProvider } from "./groq-provider";

const request = {
  columns: [{ header: "mobile number", inferredType: "text" as const, samples: ["PHONE_10_DIGITS"], aliasHints: ["mobile"] }],
  destinationFields: [{ key: "mobile", label: "Mobile", type: "phone", required: true }],
};

describe("Groq mapping provider", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("requests strict structured output without provider storage", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify({ suggestions: [{ sourceHeader: "mobile number", destinationKey: "mobile", confidence: 0.94, manualReview: false }] }) } }],
      }),
    } as Response);
    global.fetch = fetchMock;

    await expect(new GroqMappingProvider("test-key").suggest(request, new AbortController().signal)).resolves.toEqual([
      { sourceHeader: "mobile number", destinationKey: "mobile", confidence: 0.94, manualReview: false },
    ]);

    const options = fetchMock.mock.calls[0][1] as RequestInit;
    const body = JSON.parse(String(options.body));
    expect(body.store).toBe(false);
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(String(options.body)).toContain("PHONE_10_DIGITS");
  });

  it("rejects an invalid provider payload", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: "{}" } }] }),
    } as Response);
    await expect(new GroqMappingProvider("test-key").suggest(request, new AbortController().signal)).rejects.toThrow();
  });
});
