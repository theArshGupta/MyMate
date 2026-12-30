import calendars from "../data/availability.repository.js";
import exceptions from "../data/availability-exception.repository.js";
import holds from "../data/slot-reservation.repository.js";
import services from "../data/service.repository.js";
import profiles from "../data/mentor-profile.repository.js";
import { transaction } from "../config/db.js";
import { blocks, slots } from "../utils/schedule.js";
import { check, found } from "../utils/error.js";
export async function getSchedule(mentor, s) {
  const availability = await calendars.one({ mentor }, s);
  return availability
    ? { ...availability, exceptions: await exceptions.all({ mentor }, s) }
    : null;
}
export async function saveSchedule(
  mentor,
  { exceptions: dates, ...fields },
  s,
) {
  await calendars.update({ mentor }, { $set: fields }, s, true);
  await exceptions.remove({ mentor }, s);
  if (dates.length)
    await exceptions.insert(
      dates.map((d) => ({ ...d, mentor })),
      s,
    );
  return getSchedule(mentor, s);
}
export async function personal(user, data) {
  const mentor = found(await profiles.one({ user }))._id;
  return data
    ? transaction((s) => saveSchedule(mentor, data, s))
    : getSchedule(mentor);
}
function live(now) {
  return {
    $or: [{ expires: { $gt: new Date(now) } }, { expires: { $exists: false } }],
    start: { $gte: new Date(now) },
  };
}
export async function populateNext(items) {
  if (!items.length) return;
  const now = Date.now(),
    query = { mentor: { $in: items.map((x) => x._id) } };
  const [schedules, dates, busy] = await Promise.all([
    calendars.all(query),
    exceptions.all(query),
    holds.all({ ...query, ...live(now) }),
  ]);
  for (const x of items) {
    const a = schedules.find((v) => v.mentor === x._id);
    if (!a || !x.services.length) continue;
    a.exceptions = dates.filter((v) => v.mentor === x._id);
    x.next = slots(
      a,
      Math.min(...x.services.map((v) => v.duration)),
      busy.filter((v) => v.mentor === x._id),
      now,
      true,
    )[0];
  }
}
export async function available(id) {
  const service = found(await services.one({ _id: id, active: true }));
  const { mentor, duration } = service;
  found(await profiles.one({ _id: mentor, published: true }));
  return slots(
    await getSchedule(mentor),
    duration,
    await holds.all({ mentor, ...live(Date.now()) }),
  );
}
export async function reserve(
  { mentor, _id: booking, start, duration, expires },
  s,
) {
  const now = Date.now();
  const valid = slots(await getSchedule(mentor, s), duration, [], now);
  check(
    valid.includes(start.toISOString()),
    "Outside available hours",
    409,
    "SLOT_UNAVAILABLE",
  );
  const times = blocks(start, duration);
  await holds.remove(
    { mentor, start: { $in: times }, expires: { $lte: new Date(now) } },
    s,
  );
  const keep = await holds.all({ booking }, s);
  const fresh = times.filter((t) => !keep.some((x) => +x.start === +t));
  if (fresh.length)
    await holds.insert(
      fresh.map((start) => ({ mentor, booking, start, expires })),
      s,
    );
  await holds.remove({ booking, start: { $nin: times } }, s);
}
export async function confirmBlocks(b, s) {
  const count = await holds.count(
    { booking: b._id, expires: { $gt: new Date() } },
    s,
  );
  if (count !== b.duration / 15) return false;
  for (const start of blocks(b.start, b.duration))
    found(
      await holds.update(
        { booking: b._id, start },
        { $unset: { expires: 1 } },
        s,
      ),
    );
  return true;
}
export const release = (booking, s) => holds.remove({ booking }, s);
