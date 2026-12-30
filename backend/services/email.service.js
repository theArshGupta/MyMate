import nodemailer from "nodemailer";
import { DateTime } from "luxon";
import { config, configured } from "../config/env.js";
import users from "../data/user.repository.js";
import meetings from "../data/meeting.repository.js";
import { check, found } from "../utils/error.js";
export const smtpReady = () =>
  configured("SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "EMAIL_FROM");
const escape = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export async function sendMail(b, job) {
  check(smtpReady(), "SMTP not configured", 503, "SMTP_CONFIG");
  const e = process.env;
  const transport = nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: Number(e.SMTP_PORT),
    secure: e.SMTP_PORT === "465",
    auth: { user: e.SMTP_USER, pass: e.SMTP_PASS },
    connectionTimeout: 12000,
    socketTimeout: 30000,
  });
  const user = found(await users.one({ _id: job.user }));
  const link =
    config.origin +
    (b.host === job.user ? "/incoming" : "/bookings") +
    "?id=" +
    b._id;
  const meeting =
    job.label === "Meeting ready"
      ? await meetings.one({ booking: b._id, status: "GENERATED" })
      : null;
  if (job.label === "Meeting ready" && !meeting) return;
  const rows = [
    b.title,
    b.hostName + " & " + b.learnerName,
    DateTime.fromJSDate(b.start)
      .setZone(user.zone)
      .toFormat("dd LLL yyyy · HH:mm ZZZZ") +
      " · " +
      b.duration +
      " minutes",
    "INR " + (b.price / 100).toFixed(2) + " · Demo · " + b.status,
    "Booking " + b._id,
  ];
  const html =
    '<div style="max-width:520px;margin:auto;font:16px Arial;color:#182449;padding:32px;border:1px solid #dee4f3;border-radius:18px"><strong style="color:#404bd6">MyMate / MyAnatomy</strong><h2>' +
    escape(job.label) +
    "</h2>" +
    rows.map((v) => "<p>" + escape(v) + "</p>").join("") +
    '<a href="' +
    escape(link) +
    '">View booking</a>' +
    (meeting
      ? ' · <a href="' + escape(meeting.url) + '">Join Google Meet</a>'
      : "") +
    "</div>";
  const response = await transport.sendMail({
    from: e.EMAIL_FROM,
    to: user.email,
    subject: "MyMate · " + job.label,
    messageId: "<" + job._id + "@mymate.local>",
    html,
    text: [job.label, ...rows, link, meeting?.url].join("\n"),
  });
  check(
    response.accepted?.length,
    "SMTP rejected recipient",
    503,
    "SMTP_REJECTED",
  );
}
