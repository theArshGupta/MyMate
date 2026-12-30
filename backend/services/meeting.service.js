import { calendar } from "../config/google.js";
import users from "../data/user.repository.js";
import meetings from "../data/meeting.repository.js";
import bookings from "../data/booking.repository.js";
import jobs from "../data/background-job.repository.js";
import { transaction } from "../config/db.js";
import { participant } from "./booking.service.js";
import { notify } from "./job.service.js";
import { check, found } from "../utils/error.js";
const event = (b) => ({
  calendarId: process.env.GOOGLE_CALENDAR_ID || "primary",
  eventId: "aa" + b._id,
});
export async function access(user, booking) {
  await participant(user, booking);
  return found(await meetings.one({ booking }));
}
export async function retry(user, booking) {
  const b = await participant(user, booking);
  check(b.status === "CONFIRMED");
  return found(
    await jobs.update(
      {
        booking,
        revision: b.revision,
        kind: "MEET",
        status: { $in: ["WAITING", "FAILED"] },
      },
      { status: "WAITING", runAt: new Date(), attempts: 0 },
    ),
  );
}
export async function cancelEvent(b, provider = calendar) {
  try {
    await (await provider()).delete({ ...event(b), sendUpdates: "all" });
  } catch (e) {
    if (![404, 410].includes(e.code)) throw e;
  }
}
export async function generate(b, provider = calendar) {
  const { calendarId, eventId } = event(b);
  const q = { booking: b._id };
  try {
    const api = await provider();
    const previous = found(await meetings.one(q));
    const [host, learner] = await Promise.all([
      users.one({ _id: b.host }),
      users.one({ _id: b.learner }),
    ]);
    const times = {
      start: { dateTime: b.start.toISOString() },
      end: { dateTime: b.end.toISOString() },
    };
    const conferenceData = {
      createRequest: {
        requestId: b._id + "-" + previous.attempt,
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    };
    let data;
    try {
      data = (await api.get({ calendarId, eventId })).data;
    } catch (e) {
      if (e.code !== 404) throw e;
      try {
        data = (
          await api.insert({
            calendarId,
            conferenceDataVersion: 1,
            sendUpdates: "all",
            requestBody: {
              id: eventId,
              summary: "MyMate · " + b.title,
              ...times,
              attendees: [{ email: host.email }, { email: learner.email }],
              conferenceData,
            },
          })
        ).data;
      } catch (err) {
        if (err.code !== 409) throw err;
        data = (await api.get({ calendarId, eventId })).data;
      }
    }
    const failed =
      data.conferenceData?.createRequest?.status?.statusCode === "failure";
    if (Date.parse(data.start?.dateTime) !== +b.start || failed) {
      data = (
        await api.patch({
          calendarId,
          eventId,
          conferenceDataVersion: 1,
          sendUpdates: "all",
          requestBody: { ...times, ...(failed ? { conferenceData } : {}) },
        })
      ).data;
    }
    const url =
      data.hangoutLink ||
      data.conferenceData?.entryPoints?.find(
        (p) => p.entryPointType === "video",
      )?.uri;
    const state = data.conferenceData?.createRequest?.status?.statusCode;
    if (state === "failure") await meetings.update(q, { $inc: { attempt: 1 } });
    check(state !== "failure", "Conference failed", 503, "GOOGLE_FAILED");
    check(
      /^https:\/\/meet\.google\.com\//.test(url || ""),
      "Waiting for conference",
      503,
      "PENDING",
    );
    await transaction(async (s) => {
      const live = await bookings.one({ _id: b._id }, s);
      if (live.status !== "CONFIRMED" || live.revision !== b.revision) return;
      await meetings.update(
        q,
        { url, eventId, status: "GENERATED", reason: "" },
        s,
      );
      await notify(b, "Meeting ready", s);
    });
  } catch (e) {
    const live = await bookings.one({ _id: b._id });
    if (live.status === "CONFIRMED" && live.revision === b.revision)
      await meetings.update(
        { ...q, status: { $ne: "GENERATED" } },
        {
          eventId,
          status: e.code === "PENDING" ? "PENDING" : "FAILED",
          reason:
            e.code === "GOOGLE_CONFIG"
              ? "Google Calendar credentials missing"
              : e.code === "PENDING"
                ? "Waiting for Google Meet"
                : "Calendar generation failed",
        },
      );
    throw e;
  }
}
