import type { AiMappingRequest, AiMappingResult } from "@/application/services/ai-mapping";
import type { PlanCode } from "@/domain/plans/catalog";
export interface PaymentProvider { createOrder(input: { orderId: string; customerId: string; amount: number }): Promise<{ transactionToken: string; providerOrderId: string }>; verifyWebhook(payload: Record<string, string>): Promise<boolean>; }
export interface AiMappingProvider { suggest(request: AiMappingRequest, signal: AbortSignal): Promise<AiMappingResult>; }
export interface RateLimitProvider { allow(key: string): Promise<boolean>; }
export interface AdProvider { placement(plan: PlanCode, viewport: "mobile" | "desktop"): "none" | "house" | "family-safe"; }
export interface AnalyticsStorageProvider { append(datasetId: string, ownerId: string, rows: readonly unknown[]): Promise<void>; }
export interface ExportEntitlementRepository { reserve(userId: string, rowCount: number, fingerprint: string, idempotencyKey: string): Promise<{ permit: string; remaining: number | null; reused: boolean }>; }
export interface TemplateRepository { list(userId: string): Promise<unknown[]>; create(userId: string, template: unknown): Promise<unknown>; }
