import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { body, validId } from "../middleware/validate.js";
import { profile } from "../utils/profile.js";
import { offering } from "../utils/offering.js";
import { schedule } from "../utils/schedule.js";
import * as c from "../controllers/availability.controller.js";
const r = Router();
r.param("id", validId);
r.get("/availability", auth, c.schedule);
r.put("/availability", auth, body(schedule), c.schedule);
r.get("/availability/:id", c.times);
r.post(
  "/mentors",
  auth,
  body(z.object({ profile, service: offering, schedule })),
  c.create,
);
export default r;
