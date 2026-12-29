import {
  register,
  login,
  startSession,
  publicUser,
} from "../services/auth.service.js";
import { sessions } from "../models/session.model.js";
export function current(req, res) {
  res.json(publicUser(req.user));
}
export async function signUp(req, res) {
  await startSession(req, res, await register(req.body));
}
export async function signIn(req, res) {
  await startSession(req, res, await login(req.body));
}
export async function logout(req, res) {
  if (req.sessionId) await sessions.deleteOne({ _id: req.sessionId });
  res.clearCookie("session").json(null);
}
