import { signIn, logout, edit, publicUser } from "../services/auth.service.js";
import { config } from "../config/env.js";
import { send, action } from "./http.js";
const cookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: config.origin.startsWith("https:"),
  path: "/",
};
export async function login(req, res) {
  const { user, token } = await signIn(req.body);
  res.cookie("mm_session", token, { ...cookie, maxAge: 43200000 });
  send(res, user, req.body.name ? 201 : 200);
}
export async function exit(req, res) {
  await logout(req.user);
  res.clearCookie("mm_session", cookie);
  send(res, null);
}
export const session = action((req) =>
  req.user ? publicUser(req.user) : null,
);
export const update = action((req) => edit(req.uid, req.body));
