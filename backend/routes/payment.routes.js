import { Router, raw } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { body, query, validId } from "../middleware/validate.js";
import { page } from "../utils/validation.js";
import * as c from "../controllers/payment.controller.js";
export const hooks = Router();
hooks.post(
  "/webhooks/razorpay",
  raw({ type: "application/json", limit: "256kb" }),
  c.webhook,
);
const r = Router();
r.param("id", validId);
r.get("/payments", auth, query(page), c.history);
r.post("/payments/:id/order", auth, c.order);
r.post(
  "/payments/:id/verify",
  auth,
  body(
    z.object({
      razorpay_payment_id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
      razorpay_order_id: z.string().max(90),
      razorpay_signature: z.string().length(64),
    }),
  ),
  c.verify,
);
r.post("/payments/:id/simulate", auth, c.simulate);
export default r;
