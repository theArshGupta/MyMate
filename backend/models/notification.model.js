import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Notification",
  {
    user: ref("User"),
    booking: ref("Booking"),
    label: required,
    title: required,
    key: { ...required, unique: true },
    read: { type: Boolean, default: false },
  },
  [[{ user: 1, read: 1, createdAt: -1 }]],
);
