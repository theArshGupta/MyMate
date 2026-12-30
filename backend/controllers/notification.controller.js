import { action } from "./http.js";
import { history, read } from "../services/notification.service.js";
import { config } from "../config/env.js";
import { ready } from "../config/razorpay.js";
import { smtpReady } from "../services/email.service.js";
import { googleReady } from "../config/google.js";
export const list = action((r) => history(r.uid, r.filters));
export const mark = action((r) => read(r.uid, r.params.id));
export const settings = action(() => ({
  mode: config.mode,
  razorpay: ready(),
  google: googleReady(),
  smtp: smtpReady(),
  commission: config.commission,
  cutoff: config.cutoff,
}));
