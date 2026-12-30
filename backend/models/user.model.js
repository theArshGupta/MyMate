import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "User",
  {
    name: required,
    email: { ...required, unique: true },
    passwordHash: required,
    zone: { ...required, default: "Asia/Kolkata" },
    avatar: String,
    version: { type: Number, default: 0 },
    demo: Boolean,
  },
  [],
);
