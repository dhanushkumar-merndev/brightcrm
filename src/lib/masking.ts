const EMAIL = /^[^\s@]+@([^\s@]+)$/i;
const PHONE = /^\+?[\d\s()-]{7,18}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/;
const FORBIDDEN_KEYS = /^(name|email|phone|mobile|address|notes?|message|file(name)?)$/i;

export function normalizeHeader(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase("en-IN").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
}

export function maskSample(value: unknown): string {
  const source = String(value ?? "").trim();
  if (!source) return "BLANK";
  const email = EMAIL.exec(source);
  if (email) {
    const maskedProvider = email[1].split(".")[0].replace(/[^a-z0-9]/gi, "_").toLocaleUpperCase("en-IN");
    const provider = /[A-Z0-9]/.test(maskedProvider) ? maskedProvider : "OTHER";
    return `EMAIL_PROVIDER_${provider}`;
  }
  if (ISO_DATE.test(source)) return "DATE_ISO";
  if (PHONE.test(source)) return `PHONE_${source.replace(/\D/g, "").length}_DIGITS`;
  if (/^-?\d+(?:\.\d+)?$/.test(source)) return source.includes(".") ? "NUMBER_DECIMAL" : "NUMBER_INTEGER";
  if (/^(true|false|yes|no)$/i.test(source)) return "BOOLEAN_TEXT";
  return /^[\p{L} .'-]+$/u.test(source) && source.split(/\s+/).length <= 4 ? "PERSON_NAME" : "TEXT_PATTERN";
}

export function containsForbiddenPersonalFields(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(containsForbiddenPersonalFields);
  return Object.entries(value).some(([key, nested]) => FORBIDDEN_KEYS.test(key) || containsForbiddenPersonalFields(nested));
}

export const SAFE_SAMPLE_PATTERN = /^(BLANK|PHONE_\d{1,2}_DIGITS|EMAIL_PROVIDER_[A-Z0-9_]+|DATE_ISO|NUMBER_(DECIMAL|INTEGER)|BOOLEAN_TEXT|PERSON_NAME|CITY_TEXT|TEXT_PATTERN)$/;
