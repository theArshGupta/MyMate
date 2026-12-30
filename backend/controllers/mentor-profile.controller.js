import * as mentors from "../services/mentor-profile.service.js";
import { action } from "./http.js";
import { categories } from "../utils/profile.js";
export const options = action(() => categories);
export const mine = action((r) => mentors.mine(r.uid));
export const edit = action((r) => mentors.edit(r.uid, r.body));
export const publish = action((r) => mentors.publish(r.uid, r.body.published));
export const search = action((r) => mentors.discover(r.uid, r.filters));
export const save = action((r) =>
  mentors.save(r.uid, r.params.id, r.method === "PUT"),
);
