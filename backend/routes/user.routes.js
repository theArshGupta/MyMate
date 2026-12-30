import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { text, zone } from "../utils/validation.js";
import { body } from "../middleware/validate.js";
import { auth } from "../middleware/auth.js";
import * as c from "../controllers/user.controller.js";
const r = Router();
const credentials = z.object({
  email: z.string().trim().email().max(250).toLowerCase(),
  password: z.string().min(8).max(72),
});
const limit = rateLimit({
  windowMs: 600000,
  limit: 40,
  message: { success: false, message: "Try again later", code: "RATE_LIMIT" },
});
r.post(
  "/auth/register",
  limit,
  body(credentials.extend({ name: text(90) })),
  c.login,
);
r.post("/auth/login", limit, body(credentials), c.login);
r.get("/auth/session", c.session);
r.post("/auth/logout", auth, c.exit);
r.patch("/users/me", auth, body(z.object({ name: text(90), zone })), c.update);
export default r;
