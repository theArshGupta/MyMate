import { DateTime } from "luxon";
import { z } from "zod";
import { zone } from "./validation.js";
const time = z.string().regex(/^([01]\d|2[0-3]):(00|15|30|45)$/);
const range = z.object({ start: time, end: time });
export const schedule = z
  .object({
    zone,
    notice: z.number().int().min(0).max(10080),
    advance: z.number().int().min(1).max(90),
    weekly: z
      .array(range.extend({ day: z.number().int().min(1).max(7) }))
      .max(70),
    exceptions: z
      .array(
        z.object({ date: z.string().date(), ranges: z.array(range).max(10) }),
      )
      .max(365),
  })
  .superRefine((v, c) => {
    for (const r of [...v.weekly, ...v.exceptions.flatMap((x) => x.ranges)])
      if (r.start >= r.end)
        c.addIssue({ code: "custom", message: "End must follow start" });
    if (new Set(v.exceptions.map((x) => x.date)).size !== v.exceptions.length)
      c.addIssue({ code: "custom", message: "Duplicate date override" });
  });
export const quarter = 900000;
export const blocks = (start, duration) =>
  Array.from(
    { length: duration / 15 },
    (_, i) => new Date(+start + i * quarter),
  );
export function slots(
  availability,
  duration,
  busy = [],
  now = Date.now(),
  first = false,
) {
  if (!availability) return [];
  const { zone, weekly, exceptions, notice, advance } = availability;
  const from = DateTime.fromMillis(now, { zone }).startOf("day"),
    until = DateTime.fromMillis(now, { zone })
      .plus({ days: advance })
      .toMillis();
  const taken = new Set(busy.map((b) => +b.start)),
    result = new Set();
  for (let i = 0; i <= advance; i++) {
    const date = from.plus({ days: i }).toISODate();
    const ranges =
      exceptions.find((x) => x.date === date)?.ranges ??
      weekly.filter((x) => x.day === from.plus({ days: i }).weekday);
    for (const { start, end } of ranges) {
      const a = DateTime.fromISO(date + "T" + start, { zone }),
        b = DateTime.fromISO(date + "T" + end, { zone });
      if (a.toFormat("HH:mm") !== start || b.toFormat("HH:mm") !== end)
        continue;
      for (let t = +a; t + duration * 60000 <= +b && t <= until; t += quarter) {
        if (
          t > now &&
          t >= now + notice * 60000 &&
          !blocks(t, duration).some((d) => taken.has(+d))
        )
          result.add(t);
      }
    }
    if (first && result.size) break;
  }
  return [...result]
    .sort((a, b) => a - b)
    .map((t) => new Date(t).toISOString());
}
