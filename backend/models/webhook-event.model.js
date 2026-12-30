import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "WebhookEvent",
  { event: { ...required, unique: true }, kind: required, orderId: required },
  [],
);
