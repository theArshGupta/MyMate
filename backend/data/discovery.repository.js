import profiles from "./mentor-profile.repository.js";
const literal = (s) =>
  new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
export function searchProfiles(f, saved) {
  const match = { published: true },
    services = { active: true };
  if (f.saved) match._id = { $in: saved };
  for (const [field, key] of [
    ["company", "company"],
    ["industry", "industry"],
    ["skill", "skills"],
  ])
    if (f[field]) match[key] = literal(f[field]);
  if (f.years) match.years = { $gte: f.years };
  if (f.q)
    match.$or = [
      "name",
      "company",
      "skills",
      "specializations",
      "industry",
      "designation",
      "categories",
    ].map((k) => ({ [k]: literal(f.q) }));
  if (f.category) services.category = f.category;
  if (f.min != null || f.max != null)
    services.price = {
      $gte: f.min ?? 0,
      $lte: f.max ?? Number.MAX_SAFE_INTEGER,
    };
  return profiles.aggregate([
    { $match: match },
    { $project: { photo: 0 } },
    {
      $lookup: {
        from: "services",
        localField: "_id",
        foreignField: "mentor",
        pipeline: [
          { $match: services },
          { $project: { category: 1, price: 1, duration: 1 } },
        ],
        as: "services",
      },
    },
    {
      $lookup: {
        from: "reviews",
        localField: "_id",
        foreignField: "mentor",
        pipeline: [{ $project: { rating: 1 } }],
        as: "ratings",
      },
    },
    {
      $set: {
        rating: { $ifNull: [{ $avg: "$ratings.rating" }, 0] },
        reviewCount: { $size: "$ratings" },
        price: { $min: "$services.price" },
      },
    },
    {
      $match: {
        rating: { $gte: f.rating ?? 0 },
        ...(f.category || f.min != null || f.max != null
          ? { "services.0": { $exists: true } }
          : {}),
      },
    },
    { $unset: "ratings" },
    {
      $sort: {
        [{
          rating: "rating",
          price: "price",
          experience: "years",
          newest: "createdAt",
        }[f.sort] || "rating"]: f.sort === "price" ? 1 : -1,
        _id: 1,
      },
    },
    ...(f.available || f.sort === "soonest"
      ? []
      : [
          {
            $facet: {
              items: [{ $skip: (f.page - 1) * f.limit }, { $limit: f.limit }],
              count: [{ $count: "total" }],
            },
          },
        ]),
  ]);
}
