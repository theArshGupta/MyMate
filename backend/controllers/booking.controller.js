import * as bookings from "../services/booking.service.js";
import { download } from "../services/storage.service.js";
import { action } from "./http.js";
export const create = action((r) => bookings.book(r.user, r.body, r.file), 201);
export const list = action((r) => bookings.history(r.uid, r.filters));
export const detail = action(async (r) =>
  bookings.view(await bookings.participant(r.uid, r.params.id)),
);
export async function file(req, res) {
  res
    .attachment("resume.pdf")
    .type("application/pdf")
    .send(await download(req.uid, req.params.id));
}
export const slots = action((r) => bookings.replacement(r.uid, r.params.id));
