import { check, text, email, id } from "../utils/validation.utils.js";
import { findExpert } from "./expert.service.js";
import { randomUUID } from "node:crypto";
import { bookings } from "../models/booking.model.js";
import { update } from "../data/booking-repository.js";
export function now() {
  return new Date(Date.now() + 19800000)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");
}
export async function reserve(owner, data) {
  const { expert, kind, role, slot, phone } = data;
  const person = await findExpert(expert);
  check(owner !== "user:" + expert, "You cannot book yourself.");
  check(
    person.skills.includes(role) &&
      [0, 1, 2].includes(kind) &&
      typeof phone === "string" &&
      /^\d{10}$/.test(phone),
    "Invalid role, session or phone.",
  );
  check(
    typeof slot === "string" &&
      /^\d{4}-\d\d-\d\d \d\d:00$/.test(slot) &&
      person.hours.includes(Number(slot.slice(11, 13))),
    "Select an available time.",
  );
  const time = Date.parse(slot.replace(" ", "T") + ":00+05:30");
  check(
    time > Date.now() &&
      time < Date.now() + 15 * 86400000 &&
      new Date(time).toISOString().slice(0, 10) === slot.slice(0, 10),
    "Invalid date.",
  );
  const price = Math.round(person.fee / 2 ** kind);
  const fields = {
    owner,
    expert,
    student: text(data.student),
    email: email(data.email),
    phone,
    role,
    kind,
    slot,
    price,
    commission: Math.round(price * 20) / 100,
  };
  if (data.id) {
    await update(
      {
        _id: id(data.id),
        owner,
        expert,
        slot: { $gt: now() },
        feedback: { $exists: false },
      },
      fields,
    );
  } else {
    if (!person.sample)
      fields.link = "https://meet.jit.si/MyAnatomy-" + randomUUID();
    await bookings.insertOne(fields);
  }
}
