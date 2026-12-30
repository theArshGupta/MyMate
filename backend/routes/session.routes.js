import { Router } from "express";
import { z } from "zod";
import { identifier, text, page } from "../utils/validation.js";
import { auth } from "../middleware/auth.js";
import { validId, body, query } from "../middleware/validate.js";
import * as c from "../controllers/session.controller.js";
const r = Router();
r.param("id", validId);
r.post("/bookings/:id/cancel", auth, c.update("cancel"));
r.post("/bookings/:id/complete", auth, c.update("complete"));
r.post(
  "/bookings/:id/reschedule",
  auth,
  body(z.object({ start: z.string().datetime() })),
  c.update("reschedule"),
);
r.get("/reviews", query(page.extend({ mentor: identifier })), c.reviews);
r.post(
  "/reviews",
  auth,
  body(
    z.object({
      booking: identifier,
      rating: z.number().int().min(1).max(5),
      feedback: text(2000),
    }),
  ),
  c.submit,
);
r.get("/earnings", auth, query(page), c.earnings);
r.get("/payouts", auth, query(page), c.payouts);
r.post("/payouts", auth, c.settle);
export default r;
