import { users } from "../models/user.model.js";
import { requests } from "../models/request.model.js";
import { bookings } from "../models/booking.model.js";
import { profile, directory } from "../services/expert.service.js";
import { ROLES } from "../data/experts.js";
import { check, text, email, id } from "../utils/validation.utils.js";
export async function catalog(req, res) {
  res.json({ roles: ROLES, experts: await directory() });
}
export async function apply(req, res) {
  const data = profile(req.body);
  const result = await users.updateOne(
    { _id: req.user._id, role: req.user.role },
    { $set: { profile: data, role: "pending" } },
  );
  check(result.matchedCount, "Refresh your account.", 409);
  res.json(true);
}
export async function availability(req, res) {
  const { hours, fee } = profile({
    ...req.user.profile,
    hours: req.body.hours,
    fee: req.body.fee,
  });
  await users.updateOne(
    { _id: req.user._id },
    { $set: { "profile.hours": hours, "profile.fee": fee } },
  );
  res.json(true);
}
export async function enquiry(req, res) {
  const { programme, organization } = req.body;
  await requests.insertOne({
    programme: text(programme),
    organization: text(organization),
    email: email(req.body.email),
    created: new Date(),
  });
  res.json(true);
}
export async function overview(req, res) {
  const applicants = await users
    .find(
      { role: "pending" },
      { projection: { name: 1, email: 1, profile: 1 } },
    )
    .toArray();
  const enquiries = await requests
    .find()
    .sort({ created: -1 })
    .limit(100)
    .toArray();
  const count = await bookings.countDocuments();
  const ledger = await bookings
    .find(
      { feedback: { $exists: true }, expert: { $type: "string" } },
      {
        projection: {
          student: 1,
          expert: 1,
          slot: 1,
          price: 1,
          commission: 1,
          receivedAt: 1,
          paidAt: 1,
        },
      },
    )
    .sort({ slot: -1 })
    .toArray();
  res.json({ applicants, enquiries, count, ledger });
}
export async function decide(req, res) {
  check(typeof req.body.approve === "boolean");
  const result = await users.updateOne(
    { _id: id(req.body.id), role: "pending" },
    { $set: { role: req.body.approve ? "expert" : "student" } },
  );
  check(result.matchedCount, "Application already processed.", 409);
  res.json(true);
}
