import { cancelOrder, placeOrder } from "../domain/transitions.ts";
import type { NewOrder } from "../domain/transitions.ts";
import type { CancelledOrder, PendingOrder } from "../domain/order.ts";
import type { Dependencies } from "./ports.ts";

/** Saves the order; the payment worker picks it up later. */
export const place = (p: Dependencies, input: NewOrder): PendingOrder => {
  const order = placeOrder(input);
  p.orders.save(order);
  return order;
};

/** The customer can cancel only while the order waits for the worker. */
export const cancel = (p: Dependencies, order: PendingOrder): CancelledOrder => {
  const cancelled = cancelOrder(order, p.clock());
  p.orders.save(cancelled);
  return cancelled;
};
