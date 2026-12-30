import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "AvailabilityException",
  {
    mentor: ref("MentorProfile"),
    date: required,
    ranges: [{ _id: false, start: String, end: String }],
  },
  [[{ mentor: 1, date: 1 }, { unique: true }]],
);
