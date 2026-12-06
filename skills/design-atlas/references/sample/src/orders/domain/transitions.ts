import type {
  AuthorizingOrder,
  CancelledOrder,
  DeclinedOrder,
  FailedOrder,
  Order,
  PaidOrder,
  PaymentError,
  PaymentId,
  PendingOrder,
  Timestamp,
} from "./order.ts";

/**
 * The moves of an order between its states. Each one builds the next state
 * from the fields that state may hold, so a field the next state must not hold
 * cannot be carried over.
 */

export type NewOrder = Pick<Order, "customerId" | "id" | "items" | "placedAt" | "total">;
/** A new order has not been tried yet. */
export const placeOrder = (order: NewOrder): PendingOrder => ({
  ...order,
  attempts: 0,
  lastTriedAt: null,
  paidAt: null,
  status: "pending",
});

const base = (order: Order) => ({
  attempts: order.attempts,
  customerId: order.customerId,
  id: order.id,
  items: order.items,
  placedAt: order.placedAt,
  total: order.total,
});

/** The worker took the order. The try is counted before the payment service is called. */
export const startAuthorization = (order: PendingOrder, now: Timestamp): AuthorizingOrder => ({
  ...base(order),
  attempts: order.attempts + 1,
  lastError: order.lastError,
  lastTriedAt: now,
  paidAt: null,
  status: "authorizing",
});

/** Back to waiting after the payment service did not answer. When and why are kept. */
export const retryLater = (order: AuthorizingOrder, error: PaymentError): PendingOrder => ({
  ...base(order),
  lastError: error,
  lastTriedAt: order.lastTriedAt,
  paidAt: null,
  status: "pending",
});

export const markPaid = (order: AuthorizingOrder, paymentId: PaymentId, now: Timestamp): PaidOrder => ({
  ...base(order),
  lastTriedAt: order.lastTriedAt,
  paidAt: now,
  paymentId,
  status: "paid",
});

export const markDeclined = (order: AuthorizingOrder): DeclinedOrder => ({
  ...base(order),
  lastTriedAt: order.lastTriedAt,
  paidAt: null,
  status: "declined",
});

/** The order stops before it is paid. */
export const cancelOrder = (order: PendingOrder | AuthorizingOrder, now: Timestamp): CancelledOrder => ({
  ...base(order),
  cancelledAt: now,
  lastError: order.lastError,
  lastTriedAt: order.lastTriedAt,
  paidAt: null,
  status: "cancelled",
});

/** The payment service failed on every try. */
export const failOrder = (order: AuthorizingOrder, error: PaymentError): FailedOrder => ({
  ...base(order),
  lastError: error,
  lastTriedAt: order.lastTriedAt,
  paidAt: null,
  status: "failed",
});

export const maxAttempts = 3;
export const canRetry = (order: AuthorizingOrder): boolean => order.attempts < maxAttempts;
