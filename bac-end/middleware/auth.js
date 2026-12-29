import { sessions } from "../models/session.model.js";
import { users } from "../models/user.model.js";
import { digest } from "../services/auth.service.js";
import { randomBytes } from "node:crypto";
export async function identify(req, res, next) {
  if (req.cookies.session) {
    req.sessionId = digest(req.cookies.session);
    const session = await sessions.findOne({
      _id: req.sessionId,
      expires: { $gt: new Date() },
    });
    if (session) req.user = await users.findOne({ _id: session.userId });
  }
  let token = req.cookies.pilot;
  if (!/^[a-f0-9]{48}$/.test(token)) {
    token = randomBytes(24).toString("hex");
    res.cookie("pilot", token, {
      sameSite: "strict",
      httpOnly: true,
      maxAge: 2592000000,
      secure: req.secure,
    });
  }
  req.owner = req.user ? "user:" + req.user._id : token;
  next();
}
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || (role && req.user.role !== role))
      return res
        .status(403)
        .json({ message: "Sign in with the correct account." });
    next();
  };
}
