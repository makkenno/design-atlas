import { z } from "zod";

import { CustomerIdSchema, LineItemSchema, MoneySchema } from "../../shared/values.ts";

export const OrderIdSchema = z.uuid().brand<"OrderId">();
export const PaymentIdSchema = z.string().min(1).brand<"PaymentId">();
export const TimestampSchema = z.iso.datetime().brand<"Timestamp">();
const AttemptCountSchema = z.number().int().min(0).max(3);
export const PaymentErrorSchema = z.enum(["timeout", "service_down"]);
/** A field the state must not hold. */
const absent = z.undefined().optional();

/** The fields every order holds, whatever its state. */
const orderBase = {
  attempts: AttemptCountSchema,
  customerId: CustomerIdSchema,
  id: OrderIdSchema,
  items: z.array(LineItemSchema).min(1),
  placedAt: TimestampSchema,
  total: MoneySchema,
};

/** Waiting for the payment worker. A retried order keeps when and why its last try failed. */
export const PendingOrderSchema = z.object({
  ...orderBase,
  cancelledAt: absent,
  lastError: PaymentErrorSchema.optional(),
  lastTriedAt: TimestampSchema.nullable(),
  paidAt: z.null(),
  paymentId: absent,
  status: z.literal("pending"),
});
export const AuthorizingOrderSchema = z.object({
  ...orderBase,
  cancelledAt: absent,
  lastError: PaymentErrorSchema.optional(),
  lastTriedAt: TimestampSchema,
  paidAt: z.null(),
  paymentId: absent,
  status: z.literal("authorizing"),
});
export const PaidOrderSchema = z.object({
  ...orderBase,
  cancelledAt: absent,
  lastError: absent,
  lastTriedAt: TimestampSchema,
  paidAt: TimestampSchema,
  paymentId: PaymentIdSchema,
  status: z.literal("paid"),
});
/** The card company refused the payment. */
export const DeclinedOrderSchema = z.object({
  ...orderBase,
  cancelledAt: absent,
  lastError: absent,
  lastTriedAt: TimestampSchema,
  paidAt: z.null(),
  paymentId: absent,
  status: z.literal("declined"),
});
export const CancelledOrderSchema = z.object({
  ...orderBase,
  cancelledAt: TimestampSchema,
  lastError: PaymentErrorSchema.optional(),
  lastTriedAt: TimestampSchema.nullable(),
  paidAt: z.null(),
  paymentId: absent,
  status: z.literal("cancelled"),
});
export const FailedOrderSchema = z.object({
  ...orderBase,
  cancelledAt: absent,
  lastError: PaymentErrorSchema,
  lastTriedAt: TimestampSchema,
  paidAt: z.null(),
  paymentId: absent,
  status: z.literal("failed"),
});
export const OrderSchema = z.discriminatedUnion("status", [
  PendingOrderSchema,
  AuthorizingOrderSchema,
  PaidOrderSchema,
  DeclinedOrderSchema,
  CancelledOrderSchema,
  FailedOrderSchema,
]);

export type Order = z.infer<typeof OrderSchema>;
export type PendingOrder = z.infer<typeof PendingOrderSchema>;
export type AuthorizingOrder = z.infer<typeof AuthorizingOrderSchema>;
export type PaidOrder = z.infer<typeof PaidOrderSchema>;
export type DeclinedOrder = z.infer<typeof DeclinedOrderSchema>;
export type CancelledOrder = z.infer<typeof CancelledOrderSchema>;
export type FailedOrder = z.infer<typeof FailedOrderSchema>;
export type PaymentId = z.infer<typeof PaymentIdSchema>;
export type PaymentError = z.infer<typeof PaymentErrorSchema>;
export type Timestamp = z.infer<typeof TimestampSchema>;
