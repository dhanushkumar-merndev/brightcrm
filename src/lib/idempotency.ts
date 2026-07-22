import { isValidIdempotencyKey } from "@/domain/exports/security";
import { apiError } from "@/lib/api";
export function requireIdempotency(request: Request, requestId: string) { const value = request.headers.get("Idempotency-Key"); return isValidIdempotencyKey(value) ? { key: value } as const : { error: apiError(400, "IDEMPOTENCY_KEY_REQUIRED", "A valid Idempotency-Key header is required.", requestId) } as const; }
