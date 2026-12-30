import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import users from "../data/user.repository.js";
import { config } from "../config/env.js";
import { check, found } from "../utils/error.js";
export const publicUser = ({ _id, name, email, zone, avatar, demo }) => ({
  _id,
  name,
  email,
  zone,
  avatar,
  demo,
});
export async function authenticate(token) {
  let data;
  try {
    data = jwt.verify(token, config.secret, {
      algorithms: ["HS256"],
      issuer: "mymate",
    });
  } catch {
    return null;
  }
  return users.one({ _id: data.sub, version: data.version });
}
export async function signIn({ email, password, name }) {
  check(
    Buffer.byteLength(password) <= 72,
    "Password exceeds 72 bytes",
    400,
    "PASSWORD_LENGTH",
  );
  let user;
  if (name) {
    user = await users.create({
      email,
      name,
      passwordHash: await bcrypt.hash(password, 12),
    });
  } else {
    user = await users.one({ email });
    check(
      user && (await bcrypt.compare(password, user.passwordHash)),
      "Incorrect email or password",
      401,
      "LOGIN_FAILED",
    );
  }
  return {
    user: publicUser(user),
    token: jwt.sign({ version: user.version }, config.secret, {
      issuer: "mymate",
      subject: user._id,
      expiresIn: "12h",
    }),
  };
}
export async function logout(user) {
  await users.update({ _id: user._id }, { $inc: { version: 1 } });
}
export async function edit(id, fields) {
  return publicUser(found(await users.update({ _id: id }, { $set: fields })));
}
