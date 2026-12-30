import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Service",
  {
    mentor: ref("MentorProfile"),
    title: required,
    description: required,
    category: required,
    skills: [String],
    duration: {
      type: Number,
      required: true,
      min: 15,
      max: 480,
      validate: (v) => v % 15 === 0,
    },
    price: money,
    currency: { ...choice("INR"), default: "INR" },
    prerequisites: String,
    agenda: required,
    active: { type: Boolean, default: true },
  },
  [[{ mentor: 1, active: 1, category: 1 }]],
);
