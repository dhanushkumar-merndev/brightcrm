import { DEFAULT_TEMPLATE } from "./default-template";
import { formattingCodeSchema, templateSchema } from "./schema";
describe("template schema", () => {
  it("validates the immutable default structure", () => expect(templateSchema.parse(DEFAULT_TEMPLATE)).toEqual(DEFAULT_TEMPLATE));
  it("rejects duplicate keys and positions", () => { const columns = [...DEFAULT_TEMPLATE.columns, { ...DEFAULT_TEMPLATE.columns[0], id: crypto.randomUUID() }]; expect(() => templateSchema.parse({ ...DEFAULT_TEMPLATE, columns })).toThrow("Column"); });
  it("accepts every registered formatting code", () => expect(["f","g","h","l","r","z","d","e","i","a","b","c","n","j","u","x","p","0","k","q"].map((code) => formattingCodeSchema.parse(code))).toHaveLength(20));
});
