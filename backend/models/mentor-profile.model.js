import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "MentorProfile",
  {
    user: { ...ref("User"), unique: true },
    name: required,
    company: required,
    designation: required,
    years: { type: Number, min: 0, required: true },
    industry: required,
    bio: required,
    linkedin: String,
    github: String,
    languages: [String],
    skills: [String],
    specializations: [String],
    categories: [String],
    photo: String,
    published: { type: Boolean, default: false },
    demo: Boolean,
  },
  [[{ published: 1, industry: 1, years: 1 }], [{ skills: 1 }]],
);
