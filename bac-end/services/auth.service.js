import { promisify } from "node:util";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { users } from "../models/user.model.js";
import { sessions } from "../models/session.model.js";
import { check, text, email } from "../utils/validation.utils.js";
const derive = promisify(scrypt);
const MONTH = 30 * 86400000;
const OPTIONS = {
  sameSite: "strict",
  httpOnly: true,
  maxAge: MONTH,
  secure: process.env.NODE_ENV === "production",
};
export function digest(token) {
  return createHash("sha256").update(token).digest("hex");
}
export function publicUser(user) {
  if (!user) return null;
  const { _id, name, email, role, profile } = user;
  return { id: _id, name, email, role, profile };
}
export async function register(data, role = "student") {
  const name = text(data.name),
    address = email(data.email);
  check(
    typeof data.password === "string" &&
      data.password.length >= 10 &&
      data.password.length <= 128,
    "Use a password of 10–128 characters.",
  );
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(data.password, salt, 64)).toString("hex");
  const user = { name, email: address, salt, hash, role };
  await users.insertOne(user);
  return user;
}
export async function login(data) {
  const user = await users.findOne({ email: email(data.email) });
  check(typeof data.password === "string" && data.password.length <= 128);
  const hash = await derive(data.password, user?.salt || "missing", 64);
  check(
    user && timingSafeEqual(hash, Buffer.from(user.hash, "hex")),
    "Incorrect email or password.",
    401,
  );
  return user;
}
export async function startSession(req, res, user) {
  if (req.sessionId) await sessions.deleteOne({ _id: req.sessionId });
  const token = randomBytes(32).toString("hex");
  await sessions.insertOne({
    _id: digest(token),
    userId: user._id,
    expires: new Date(Date.now() + MONTH),
  });
  res.cookie("session", token, OPTIONS).json(publicUser(user));
}
export async function seedAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const address = email(process.env.ADMIN_EMAIL);
  if (!(await users.findOne({ email: address })))
    await register(
      {
        email: address,
        name: "Administrator",
        password: process.env.ADMIN_PASSWORD,
      },
      "admin",
    );
}
