import * as payments from "../services/payment.service.js";
import { action } from "./http.js";
export const order = action((r) => payments.order(r.uid, r.params.id));
export const verify = action((r) =>
  payments.verify(r.uid, r.params.id, r.body),
);
export const simulate = action((r) => payments.simulate(r.uid, r.params.id));
export const history = action((r) => payments.history(r.uid, r.filters));
export const webhook = action(async (r) => {
  await payments.webhook(
    r.body,
    r.get("x-razorpay-signature"),
    r.get("x-razorpay-event-id"),
  );
  return null;
});
