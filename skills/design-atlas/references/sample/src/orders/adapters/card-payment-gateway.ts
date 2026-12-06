import type { PaymentGateway, PaymentRequest, PaymentResult } from "../application/ports.ts";
import { PaymentIdSchema } from "../domain/order.ts";

/** Calls the card payment service over HTTPS and turns its answer into a PaymentResult. */
export const cardPaymentGateway = (baseUrl: string, apiKey: string): PaymentGateway => ({
  authorize: async (request: PaymentRequest): Promise<PaymentResult> => {
    try {
      const response = await fetch(`${baseUrl}/v1/authorizations`, {
        body: JSON.stringify(request),
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        method: "POST",
        signal: AbortSignal.timeout(10_000),
      });
      if (response.status >= 500) {
        return { error: "service_down", kind: "error" };
      }
      return toResult(await response.json());
    } catch {
      return { error: "timeout", kind: "error" };
    }
  },
});

const toResult = (body: unknown): PaymentResult => {
  const answer = body as { declined?: boolean; paymentId?: string };
  if (answer.declined === true) {
    return { kind: "declined" };
  }
  return { kind: "approved", paymentId: PaymentIdSchema.parse(answer.paymentId) };
};
