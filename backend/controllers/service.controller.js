import { action } from "./http.js";
import * as service from "../services/service.service.js";
export const detail = action((r) => service.detail(r.uid, r.params.id));
export const list = action((r) => service.offerings(r.uid, r.filters));
export const create = action((r) => service.manage(r.uid, r.body), 201);
export const edit = action((r) => service.manage(r.uid, r.body, r.params.id));
