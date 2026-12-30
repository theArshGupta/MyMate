import { own } from "./mentor-profile.service.js";
import profiles from "../data/mentor-profile.repository.js";
import services from "../data/service.repository.js";
import reviews from "../data/review.repository.js";
import saved from "../data/saved-expert.repository.js";
import { found } from "../utils/error.js";
import { list } from "../utils/validation.js";
export async function manage(user, fields, id, s) {
  const mentor = (await own(user, s))._id;
  if (id)
    return found(
      await services.update({ _id: id, mentor }, { $set: fields }, s),
    );
  return services.create({ ...fields, mentor }, s);
}
export async function offerings(user, f) {
  return list(services, { mentor: (await own(user))._id }, f);
}
export async function detail(user, _id) {
  const profile = found(
    await profiles.one({
      _id,
      $or: [{ published: true }, ...(user ? [{ user }] : [])],
    }),
  );
  const stats = await reviews.aggregate([
    { $match: { mentor: _id } },
    {
      $group: {
        _id: null,
        rating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);
  return {
    ...profile,
    services: await services.all({ mentor: _id, active: true }, null, {
      price: 1,
    }),
    rating: stats[0]?.rating || 0,
    reviewCount: stats[0]?.reviewCount || 0,
    saved: user ? !!(await saved.one({ user, mentor: _id })) : false,
  };
}
