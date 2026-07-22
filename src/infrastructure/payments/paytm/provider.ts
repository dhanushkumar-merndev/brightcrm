import "server-only";
import PaytmChecksum from "paytmchecksum";
import { z } from "zod";
import type { PaymentProvider } from "@/application/ports";
import { getServerEnv } from "@/config/env";

const responseSchema = z.object({ body: z.object({ resultInfo: z.object({ resultStatus: z.string(), resultCode: z.string() }), txnToken: z.string().optional() }) });
export class PaytmPaymentProvider implements PaymentProvider {
  private env = getServerEnv();
  private assertConfigured() { if (!this.env.PAYTM_MID || !this.env.PAYTM_MERCHANT_KEY || !this.env.PAYTM_WEBSITE || !this.env.PAYTM_CALLBACK_URL) throw new Error("PAYMENT_NOT_CONFIGURED"); }
  async createOrder(input: { orderId: string; customerId: string; amount: number }) { this.assertConfigured(); const body = { requestType: "Payment", mid: this.env.PAYTM_MID!, websiteName: this.env.PAYTM_WEBSITE!, orderId: input.orderId, callbackUrl: this.env.PAYTM_CALLBACK_URL!, txnAmount: { value: input.amount.toFixed(2), currency: "INR" }, userInfo: { custId: input.customerId } }; const signature = await PaytmChecksum.generateSignature(JSON.stringify(body), this.env.PAYTM_MERCHANT_KEY!); const host = process.env.VERCEL_ENV === "production" ? "https://securegw.paytm.in" : "https://securegw-stage.paytm.in"; const response = await fetch(`${host}/theia/api/v1/initiateTransaction?mid=${encodeURIComponent(this.env.PAYTM_MID!)}&orderId=${encodeURIComponent(input.orderId)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body, head: { signature } }), signal: AbortSignal.timeout(10_000) }); if (!response.ok) throw new Error("PAYMENT_PROVIDER_FAILED"); const result = responseSchema.parse(await response.json()); if (result.body.resultInfo.resultStatus !== "S" || !result.body.txnToken) throw new Error("PAYMENT_PROVIDER_DECLINED"); return { transactionToken: result.body.txnToken, providerOrderId: input.orderId }; }
  async verifyWebhook(payload: Record<string, string>) { this.assertConfigured(); const signature = payload.CHECKSUMHASH; if (!signature) return false; const values = { ...payload }; delete values.CHECKSUMHASH; return PaytmChecksum.verifySignature(values, this.env.PAYTM_MERCHANT_KEY!, signature); }
}
