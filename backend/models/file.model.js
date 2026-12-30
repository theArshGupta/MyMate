import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "File",
  {
    booking: { ...ref("Booking"), unique: true },
    key: { ...required, unique: true },
    size: { type: Number, required: true },
    type: choice("application/pdf"),
  },
  [],
);
