import { action } from "./http.js";
import { onboard } from "../services/onboarding.service.js";
import { personal, available } from "../services/availability.service.js";
export const schedule = action((r) =>
  personal(r.uid, r.method === "PUT" ? r.body : null),
);
export const times = action((r) => available(r.params.id));
export const create = action((r) => onboard(r.uid, r.body), 201);
