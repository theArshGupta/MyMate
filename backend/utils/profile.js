import { z } from "zod";
import { text, page } from "./validation.js";
export const categories = [
  "Mock interview",
  "Technical lesson",
  "Career guidance",
  "Résumé review",
  "One-to-one mentorship",
  "DSA preparation",
  "System design preparation",
  "Project review",
  "HR interview preparation",
  "MBA interview preparation",
  "General professional guidance",
];
export const tags = z.array(text(55)).min(1).max(24);
const url = z
  .string()
  .url()
  .max(300)
  .startsWith("https://")
  .or(z.literal(""))
  .optional();
export const profile = z.object({
  name: text(90),
  company: text(),
  designation: text(),
  years: z.number().int().min(0).max(80),
  industry: text(80),
  bio: text(2500),
  linkedin: url,
  github: url,
  languages: tags,
  skills: tags,
  specializations: tags,
  categories: z.array(z.enum(categories)).min(1).max(categories.length),
  photo: z
    .string()
    .max(180000)
    .regex(
      /^(data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+|\/[0-9]+\.jpg|)$/,
    )
    .optional(),
});
const num = z.coerce.number().min(0).max(100000000);
export const search = page.extend({
  q: text(80).optional(),
  company: text(80).optional(),
  skill: text(55).optional(),
  industry: text(80).optional(),
  category: z.enum(categories).optional(),
  years: num.optional(),
  rating: num.optional(),
  min: num.optional(),
  max: num.optional(),
  available: z.coerce.number().int().min(1).max(90).optional(),
  sort: z
    .enum(["rating", "price", "experience", "soonest", "newest"])
    .default("rating"),
  saved: z.literal("true").optional(),
});
