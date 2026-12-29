import { Router } from "express";
import { identify } from "../middleware/auth.js";
import { auth } from "./auth.routes.js";
import { booking } from "./booking.routes.js";
import { experts } from "./expert.routes.js";
export const routes = Router();
routes.use(identify);
routes.use("/auth", auth);
routes.use(booking, experts);
routes.use((req, res) =>
  res.status(404).json({ message: "Unknown endpoint." }),
);
