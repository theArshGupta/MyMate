import { claim } from "../data/job-queue.repository.js";
import jobs from "../data/background-job.repository.js";
import bookings from "../data/booking.repository.js";
import { log } from "../config/env.js";
import { transaction } from "../config/db.js";
import { generate, cancelEvent } from "./meeting.service.js";
import { sendMail } from "./email.service.js";
import { refund } from "./refund.service.js";
import { expireDue } from "./booking.service.js";
import { notify } from "./job.service.js";
async function run(job) {
  const b = await bookings.one({ _id: job.booking });
  if (!b || b.revision !== job.revision) return;
  switch (job.kind) {
    case "EMAIL":
      if (
        job.label.startsWith("Starts") &&
        (+b.start <= Date.now() || b.status !== "CONFIRMED")
      )
        return;
      return sendMail(b, job);
    case "MEET":
      if (b.status === "CONFIRMED") await generate(b);
      return;
    case "CANCEL_EVENT":
      return cancelEvent(b);
    case "REFUND":
      return refund(b);
    case "REMINDER":
      if (b.status === "CONFIRMED" && +b.start > Date.now())
        await transaction(async (s) => {
          const latest = await bookings.one(
            { _id: b._id, status: "CONFIRMED", revision: job.revision },
            s,
          );
          if (latest) await notify(latest, job.label, s);
        });
  }
}
export async function step() {
  const job = await claim();
  if (!job) return false;
  const filter = { _id: job._id, claim: job.claim };
  try {
    await run(job);
    await jobs.update(filter, { status: "DONE", error: "" });
  } catch (e) {
    const error = String(e.code || e.name).slice(0, 64);
    log.warn({ job: job.kind, id: job._id, error }, "Background job failed");
    await jobs.update(filter, {
      error,
      status: job.attempts >= 12 ? "FAILED" : "WAITING",
      runAt: new Date(
        Date.now() + Math.min(3600000, 5000 * 2 ** (job.attempts - 1)),
      ),
    });
  }
  return true;
}
export function startWorker() {
  let busy = false;
  const timer = setInterval(async () => {
    if (busy) return;
    busy = true;
    try {
      await expireDue();
      for (let i = 0; i < 20; i++) if (!(await step())) break;
    } catch (e) {
      log.error({ error: e.name }, "Job queue unavailable");
    } finally {
      busy = false;
    }
  }, 2500);
  return () => clearInterval(timer);
}
