import { test, expect } from "vitest";
import { slots } from "../utils/schedule.js";
test("local Monday, notice, UTC, duration, blocked day and override", () => {
  const a = {
    zone: "Asia/Kolkata",
    weekly: [{ day: 1, start: "09:00", end: "10:00" }],
    advance: 2,
    notice: 15,
    exceptions: [],
  };
  const generate = () => slots(a, 45, [], Date.parse("2026-01-05T03:30Z"));
  expect(generate()).toEqual(["2026-01-05T03:45:00.000Z"]);
  a.exceptions = [{ date: "2026-01-05", ranges: [] }];
  expect(generate()).toEqual([]);
  a.exceptions[0].ranges = [{ start: "10:00", end: "10:45" }];
  expect(generate()).toEqual(["2026-01-05T04:30:00.000Z"]);
});
