import { Hono } from "hono";

import { cancel, place } from "../application/order-service.ts";
import type { Dependencies } from "../application/ports.ts";
import { NewOrderSchema, requirePending } from "./requests.ts";

export const orderRoutes = (p: Dependencies) => {
  const app = new Hono();
  app.post("/orders", async (c) => c.json(place(p, NewOrderSchema.parse(await c.req.json())), 201));
  app.post("/orders/:id/cancel", (c) => c.json(cancel(p, requirePending(p, c.req.param("id")))));
  return app;
};
