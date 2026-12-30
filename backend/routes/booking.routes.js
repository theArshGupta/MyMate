import { Router } from "express";
import { z } from "zod";
import { page, identifier } from "../utils/validation.js";
import { body, query, validId } from "../middleware/validate.js";
import { upload } from "../middleware/upload.js";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/booking.controller.js";
const r = Router();
r.param("id", validId);
const field = z.string().trim().max(3000).optional();
const booking = z.object({
  service: identifier,
  start: z.string().datetime(),
  disclosure: z.literal("true"),
  role: field,
  level: field,
  company: field,
  description: field,
  topics: field,
  instructions: field,
});
r.post("/bookings", auth, upload, body(booking), c.create);
r.get(
  "/bookings",
  auth,
  query(
    page.extend({
      incoming: z.literal("true").optional(),
      id: identifier.optional(),
      status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
    }),
  ),
  c.list,
);
r.get("/bookings/:id", auth, c.detail);
r.get("/files/:id", auth, c.file);
r.get("/bookings/:id/slots", auth, c.slots);
export default r;
