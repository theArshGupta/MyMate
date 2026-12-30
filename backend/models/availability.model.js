import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Availability",
  {
    mentor: { ...ref("MentorProfile"), unique: true },
    zone: required,
    notice: { type: Number, min: 0 },
    advance: { type: Number, min: 1 },
    weekly: [{ _id: false, day: Number, start: String, end: String }],
  },
  [],
);
