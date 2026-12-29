import { randomUUID } from "node:crypto";
export function requestId(req, res, next) {
  req.id = randomUUID();
  res.set("X-Request-ID", req.id);
  next();
}
