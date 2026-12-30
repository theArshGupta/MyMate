import { z } from "zod";
import { IANAZone } from "luxon";
export const text = (n = 150) =>
  z
    .string()
    .trim()
    .min(1)
    .max(n)
    .refine((v) => !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v), "Invalid text");
export const zone = z
  .string()
  .max(70)
  .refine((v) => IANAZone.isValidZone(v), "Invalid time zone");
export const identifier = z.string().regex(/^[0-9a-f]{24}$/);
export const page = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export async function list(
  repo,
  query,
  { page: p, limit },
  sort = { createdAt: -1 },
) {
  return {
    items: await repo.all(query, null, sort, limit, (p - 1) * limit),
    total: await repo.count(query),
    page: p,
    limit,
  };
}
