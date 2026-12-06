import { canRetry, cancelOrder, failOrder, markDeclined, markPaid, retryLater, startAuthorization } from "../domain/transitions.ts";
import type { AuthorizingOrder, Order, Timestamp } from "../domain/order.ts";
import type { Dependencies, PaymentRequest, PaymentResult } from "./ports.ts";

/** Takes the next pending order, or cancels it when an item is out of stock. */
export const claimOrder = (p: Dependencies): AuthorizingOrder | null =>
  p.orders.transaction(() => {
    const order = p.orders.nextPending();
    if (order === null) {
      return null;
    }
    const now = p.clock();
    if (!p.stock.hasAll(order.items)) {
      p.orders.save(cancelOrder(order, now));
      return null;
    }
    const next = startAuthorization(order, now);
    p.orders.save(next);
    return next;
  });

export const toPaymentRequest = (order: AuthorizingOrder): PaymentRequest => ({
  amount: order.total,
  customerId: order.customerId,
  idempotencyKey: `${order.id}:${String(order.attempts)}`,
});

/** Decides the next state from the payment service's answer. */
export const decideAfterPayment = (order: AuthorizingOrder, result: PaymentResult, now: Timestamp): Order => {
  if (result.kind === "approved") {
    return markPaid(order, result.paymentId, now);
  }
  if (result.kind === "declined") {
    return markDeclined(order);
  }
  return canRetry(order) ? retryLater(order, result.error) : failOrder(order, result.error);
};

/** One turn of the payment worker. A timer calls it every few seconds. */
export const runPaymentWorker = async (p: Dependencies): Promise<void> => {
  const order = claimOrder(p);
  if (order === null) {
    return;
  }
  const result = await p.payments.authorize(toPaymentRequest(order));
  p.orders.save(decideAfterPayment(order, result, p.clock()));
};
