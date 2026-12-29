import { Router } from "express";
import { requireRole } from "../middleware/auth.js";
import {
  schedule,
  book,
  cancel,
  meeting,
  feedback,
  rate,
  settle,
} from "../controllers/booking.controller.js";
export const booking = Router();
booking.get("/bookings", schedule);
booking.post("/book", book);
booking.post("/cancel", cancel);
booking.post("/meeting", requireRole("expert"), meeting);
booking.post("/feedback", requireRole("expert"), feedback);
booking.post("/rate", rate);
booking.post("/settle", requireRole("admin"), settle);
