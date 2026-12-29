import helmet from "helmet";
import cookieParser from "cookie-parser";
import express from "express";
import { rateLimit } from "express-rate-limit";
export function secure(app) {
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: { "upgrade-insecure-requests": null },
      },
    }),
    cookieParser(),
    express.json({ limit: "16kb" }),
  );
  app.use(
    "/api/auth",
    rateLimit({
      windowMs: 600000,
      limit: 60,
      message: { message: "Too many attempts. Please wait." },
    }),
  );
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method === "POST" &&
      (!req.is("application/json") ||
        req.get("sec-fetch-site") === "cross-site")
    )
      return res.status(403).json({ message: "Invalid request" });
    next();
  });
}
