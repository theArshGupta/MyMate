import { action } from "./http.js";
import { access, retry } from "../services/meeting.service.js";
export const get = action((r) => access(r.uid, r.params.id));
export const restart = action((r) => retry(r.uid, r.params.id), 202);
