import express from "express";
import cookieParser from "cookie-parser";
import { routes } from "../routes/index.js";
import { protect, errors } from "../middleware/security.js";
export const app = express();
import { hooks } from "../routes/payment.routes.js";
protect(app);
app.use("/api/v1", hooks);
app.use(express.json({ limit: "512kb" }), cookieParser());
app.use("/api/v1", routes);
app.use((req, res) =>
  res
    .status(404)
    .json({ success: false, code: "NOT_FOUND", message: "Endpoint not found" }),
);
app.use(errors);
