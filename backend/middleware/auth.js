import { authenticate } from "../services/auth.service.js";
import { check } from "../utils/error.js";
export async function identify(req, res, next) {
  req.user = req.cookies.mm_session
    ? await authenticate(req.cookies.mm_session)
    : null;
  req.uid = req.user?._id;
  next();
}
export function auth(req, res, next) {
  check(req.uid, "Please sign in", 401, "AUTH_REQUIRED");
  next();
}
