import { Router } from "express";
import { requireRole } from "../middleware/auth.js";
import {
  catalog,
  apply,
  availability,
  enquiry,
  overview,
  decide,
} from "../controllers/expert.controller.js";
export const experts = Router();
experts.get("/catalog", catalog);
experts.post("/apply", requireRole("student"), apply);
experts.post("/availability", requireRole("expert"), availability);
experts.post("/request", enquiry);
experts.get("/admin", requireRole("admin"), overview);
experts.post("/decision", requireRole("admin"), decide);
