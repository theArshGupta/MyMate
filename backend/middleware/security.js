import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { config, log } from "../config/env.js";
import { check } from "../utils/error.js";
import { ZodError } from "zod";
export function protect(app) {
  app.use(
    helmet(),
    cors({ origin: config.origin, credentials: true }),
    rateLimit({
      windowMs: 60000,
      limit: 300,
      message: {
        success: false,
        code: "RATE_LIMIT",
        message: "Try again shortly",
      },
    }),
  );
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.on("finish", () =>
      log.info({ method: req.method, path: req.path, status: res.statusCode }),
    );
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      req.path !== "/api/v1/webhooks/razorpay"
    ) {
      check(
        req.get("x-mymate") === "1" &&
          (!req.get("origin") || req.get("origin") === config.origin),
        "Untrusted request",
      );
    }
    next();
  });
}
export function errors(err, req, res, next) {
  if (res.headersSent) return next(err);
  let { status, code, message } = err;
  if (err instanceof ZodError) {
    status = 400;
    code = "INVALID";
    const first = err.issues[0];
    message = first.path.join(".") + " " + first.message;
  } else if (code === 11000) {
    status = 409;
    code = "CONFLICT";
    message = "This entry already exists";
  } else if (err.name === "MulterError" || err.type === "entity.too.large") {
    status = 413;
    code = "UPLOAD";
    message = "Check file type and size";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID";
    message = "Invalid JSON";
  } else if (!err.expose || typeof code !== "string" || !status) {
    log.error(
      { error: err.name, reason: err.code?.toString().slice(0, 30) },
      "Request failed",
    );
    status = 500;
    message = "Request failed. Please try again.";
    code = "INTERNAL";
  }
  res.status(status).json({ success: false, code, message });
}
