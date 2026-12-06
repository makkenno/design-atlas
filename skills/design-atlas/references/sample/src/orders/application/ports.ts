import type { LineItem, Money, CustomerId } from "../../shared/values.ts";
import type { Order, PaymentError, PaymentId, PendingOrder, Timestamp } from "../domain/order.ts";

export type PaymentRequest = Readonly<{ amount: Money; customerId: CustomerId; idempotencyKey: string }>;
export type PaymentResult =
  | Readonly<{ kind: "approved"; paymentId: PaymentId }>
  | Readonly<{ kind: "declined" }>
  | Readonly<{ error: PaymentError; kind: "error" }>;
export type PaymentGateway = Readonly<{ authorize: (request: PaymentRequest) => Promise<PaymentResult> }>;

export type OrderRepository = Readonly<{
  nextPending: () => PendingOrder | null;
  save: (order: Order) => void;
  transaction: <T>(action: () => T) => T;
}>;

export type Dependencies = Readonly<{
  clock: () => Timestamp;
  orders: OrderRepository;
  payments: PaymentGateway;
  stock: Readonly<{ hasAll: (items: readonly LineItem[]) => boolean }>;
}>;
