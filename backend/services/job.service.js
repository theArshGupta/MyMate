import jobs from "../data/background-job.repository.js";
import notifications from "../data/notification.repository.js";
export function queue(
  b,
  kind,
  s,
  { label = "", user = "", runAt = new Date() } = {},
) {
  const key = [b._id, b.revision, kind, user, label].join(":");
  return jobs.update(
    { key },
    {
      $setOnInsert: {
        booking: b._id,
        revision: b.revision,
        kind,
        user,
        label,
        runAt,
        status: "WAITING",
      },
    },
    s,
    true,
  );
}
export async function notify(b, label, s, people = [b.host, b.learner]) {
  for (const user of people) {
    const key = [b._id, b.revision, user, label].join(":");
    await notifications.update(
      { key },
      { $setOnInsert: { booking: b._id, user, label, title: b.title } },
      s,
      true,
    );
    await queue(b, "EMAIL", s, { user, label });
  }
}
export async function schedule(b, s) {
  await queue(b, "MEET", s);
  for (const minutes of [1440, 60, 10]) {
    const runAt = new Date(+b.start - minutes * 60000);
    if (+runAt > Date.now())
      await queue(b, "REMINDER", s, {
        label:
          "Starts in " +
          (minutes >= 60 ? minutes / 60 + "h" : minutes + " min"),
        runAt,
      });
  }
}
