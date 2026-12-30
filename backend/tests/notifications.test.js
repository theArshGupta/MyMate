import { test, expect, vi } from "vitest";
import { sendMail } from "../services/email.service.js";
import users from "../data/user.repository.js";
import meetings from "../data/meeting.repository.js";
const send = vi.hoisted(() => vi.fn());
vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail: send }) },
}));
test("missing SMTP fails, HTML escapes content, meeting-ready includes the returned link", async () => {
  vi.stubEnv("SMTP_HOST", "");
  await expect(sendMail({}, {})).rejects.toThrow("SMTP not configured");
  for (const k of [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "EMAIL_FROM",
  ])
    vi.stubEnv(k, "fixture");
  vi.spyOn(users, "one").mockResolvedValue({
    email: "test@example.test",
    zone: "Asia/Kolkata",
  });
  vi.spyOn(meetings, "one").mockResolvedValue({
    url: "https://meet.google.com/mock-only",
  });
  send.mockResolvedValue({ accepted: ["test@example.test"] });
  await sendMail(
    {
      _id: "book",
      host: "a",
      hostName: "A",
      learnerName: "B",
      title: "<script>",
      start: new Date(),
      duration: 45,
      price: 100000,
      status: "CONFIRMED",
    },
    { _id: "msg", user: "a", label: "Meeting ready" },
  );
  const mail = send.mock.calls[0][0];
  expect(mail.html).toContain("&lt;script&gt;");
  expect(mail.html).toContain("/incoming?id=book");
  expect(mail.text).toContain("https://meet.google.com/mock-only");
  vi.unstubAllEnvs();
});
