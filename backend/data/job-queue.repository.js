import Job from "../models/background-job.model.js";
import { randomUUID } from "node:crypto";
export function claim() {
  const now = new Date();
  return Job.findOneAndUpdate(
    {
      $or: [
        { status: "WAITING", runAt: { $lte: now } },
        { status: "RUNNING", lease: { $lt: now } },
      ],
    },
    {
      $set: {
        status: "RUNNING",
        lease: new Date(+now + 120000),
        claim: randomUUID(),
      },
      $inc: { attempts: 1 },
    },
    { new: true, sort: { runAt: 1 } },
  ).lean();
}
