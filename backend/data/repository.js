import mongoose from "mongoose";
export const id = () => new mongoose.Types.ObjectId().toString();
export function repository(model) {
  return {
    one: (q, s) =>
      model
        .findOne(q)
        .session(s || null)
        .lean(),
    all: (q, s, sort = {}, limit = 0, skip = 0) =>
      model
        .find(q)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .session(s || null)
        .lean(),
    count: (q, s) => model.countDocuments(q).session(s || null),
    async create(data, s) {
      return (await model.create([data], { session: s }))[0].toObject();
    },
    insert: (rows, s) => model.insertMany(rows, { session: s }),
    update: (q, patch, s, upsert = false) =>
      model
        .findOneAndUpdate(q, patch, {
          session: s,
          new: true,
          runValidators: true,
          upsert,
        })
        .lean(),
    remove: (q, s) => model.deleteMany(q, { session: s }),
    aggregate: (pipeline, s) => model.aggregate(pipeline).session(s || null),
  };
}
