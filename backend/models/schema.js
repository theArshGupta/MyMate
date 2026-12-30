import mongoose from "mongoose";
export const required = { type: String, required: true };
export const ref = (model, required = true) => ({
  type: String,
  ref: model,
  required,
});
export const choice = (...values) => ({ ...required, enum: values });
export const money = {
  type: Number,
  min: 0,
  required: true,
  validate: Number.isSafeInteger,
};
export function define(name, fields, indexes = []) {
  const schema = new mongoose.Schema(
    {
      _id: {
        type: String,
        default: () => new mongoose.Types.ObjectId().toString(),
      },
      ...fields,
    },
    { timestamps: true, versionKey: false },
  );
  for (const [key, options] of indexes) schema.index(key, options);
  return mongoose.model(name, schema);
}
