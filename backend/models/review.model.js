import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Review",
  {
    mentor: ref("MentorProfile"),
    user: ref("User"),
    booking: { ...ref("Booking"), unique: true },
    name: required,
    rating: { type: Number, min: 1, max: 5, required: true },
    feedback: required,
    demo: Boolean,
  },
  [[{ mentor: 1, createdAt: -1 }]],
);
