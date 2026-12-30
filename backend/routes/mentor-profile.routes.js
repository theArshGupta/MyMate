import { Router } from "express";
import { z } from "zod";
import { profile, search } from "../utils/profile.js";
import { auth } from "../middleware/auth.js";
import { body, query, validId } from "../middleware/validate.js";
import * as c from "../controllers/mentor-profile.controller.js";
const r = Router();
r.param("id", validId);
r.get("/mentors/categories", c.options);
r.get("/mentors", query(search), c.search);
r.get("/mentors/me", auth, c.mine);
r.put("/mentors/me", auth, body(profile), c.edit);
r.patch(
  "/mentors/me",
  auth,
  body(z.object({ published: z.boolean() })),
  c.publish,
);
r.put("/saved-experts/:id", auth, c.save);
r.delete("/saved-experts/:id", auth, c.save);
export default r;
