import { config } from "../config/env.js";
import { googleReady, calendar } from "../config/google.js";
import { ready } from "../config/razorpay.js";
import { smtpReady } from "../services/email.service.js";
console.table({
  mode: config.mode,
  razorpayConfigured: ready(),
  calendarConfigured: googleReady(),
  smtpConfigured: smtpReady(),
  database: config.uri ? "custom" : "local",
});
if (googleReady()) {
  try {
    await (
      await calendar()
    ).list({
      calendarId: process.env.GOOGLE_CALENDAR_ID || "primary",
      maxResults: 1,
      fields: "summary",
    });
    console.log(
      "Calendar read authorized. Event creation still needs an integration check.",
    );
  } catch {
    console.error(
      "Calendar authorization failed. Check token, scopes and calendar ID.",
    );
    process.exitCode = 1;
  }
}
