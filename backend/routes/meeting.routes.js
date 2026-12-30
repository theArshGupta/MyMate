import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { validId } from "../middleware/validate.js";
import * as c from "../controllers/meeting.controller.js";
const r = Router();
r.param("id", validId);
r.get("/meetings/:id", auth, c.get);
r.post("/meetings/:id/retry", auth, c.restart);
export default r;
