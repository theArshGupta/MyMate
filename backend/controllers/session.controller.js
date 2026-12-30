import { action } from "./http.js";
import { change } from "../services/session.service.js";
import * as review from "../services/review.service.js";
import * as finance from "../services/earnings.service.js";
export const update = (kind) =>
  action((r) => change(r.uid, r.params.id, kind, r.body?.start));
export const reviews = action((r) => review.history(r.filters));
export const submit = action((r) => review.review(r.uid, r.body), 201);
export const earnings = action((r) => finance.earnings(r.uid, r.filters));
export const payouts = action((r) => finance.history(r.uid, r.filters));
export const settle = action((r) => finance.settle(r.uid), 201);
