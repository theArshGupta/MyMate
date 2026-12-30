import { z } from "zod";
import { text } from "./validation.js";
import { categories, tags } from "./profile.js";
export const offering = z.object({
  title: text(),
  description: text(2500),
  category: z.enum(categories),
  skills: tags,
  duration: z.number().int().min(15).max(480).multipleOf(15),
  price: z.number().int().min(100).max(10000000),
  currency: z.literal("INR").default("INR"),
  prerequisites: z.string().max(1000).default(""),
  agenda: text(2000),
  active: z.boolean().default(true),
});
