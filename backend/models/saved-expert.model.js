import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "SavedExpert",
  { user: ref("User"), mentor: ref("MentorProfile") },
  [[{ user: 1, mentor: 1 }, { unique: true }]],
);
