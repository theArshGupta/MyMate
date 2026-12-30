import profiles from "../data/mentor-profile.repository.js";
import { populateNext } from "./availability.service.js";
import saved from "../data/saved-expert.repository.js";
import { searchProfiles } from "../data/discovery.repository.js";
import { check, found } from "../utils/error.js";
export const mine = (user, s) => profiles.one({ user }, s);
export const own = async (user, s) => found(await mine(user, s));
export const edit = (user, fields, s) =>
  profiles.update({ user }, { $set: fields }, s, true);
export async function publish(user, published) {
  return found(await profiles.update({ user }, { published }));
}
export async function save(user, mentor, on) {
  found(await profiles.one({ _id: mentor, published: true }));
  if (on)
    await saved.update({ user, mentor }, { $set: { mentor } }, null, true);
  else await saved.remove({ user, mentor });
  return { saved: on };
}
export async function discover(user, f) {
  check(!f.saved || user, "Please sign in", 401, "AUTH_REQUIRED");
  const ids = user ? (await saved.all({ user })).map((x) => x.mentor) : [];
  const results = await searchProfiles(f, ids);
  const dynamic = f.available || f.sort === "soonest";
  let items = dynamic ? results : results[0].items;
  let total = dynamic ? items.length : results[0].count[0]?.total || 0;
  await populateNext(items);
  if (dynamic) {
    if (f.available)
      items = items.filter(
        (x) =>
          x.next && Date.parse(x.next) <= Date.now() + f.available * 86400000,
      );
    if (f.sort === "soonest")
      items.sort(
        (a, b) =>
          (Date.parse(a.next) || Infinity) - (Date.parse(b.next) || Infinity),
      );
    total = items.length;
    items = items.slice((f.page - 1) * f.limit, f.page * f.limit);
  }
  const photos = await profiles.all({ _id: { $in: items.map((i) => i._id) } });
  return {
    items: items.map((x) => ({
      ...x,
      saved: ids.includes(x._id),
      photo: photos.find((p) => p._id === x._id)?.photo,
    })),
    total,
    page: f.page,
    limit: f.limit,
  };
}
