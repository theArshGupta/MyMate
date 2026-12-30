import { configured } from "./env.js";
import { check } from "../utils/error.js";
export const googleReady = () =>
  configured(
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REDIRECT_URI",
    "GOOGLE_REFRESH_TOKEN",
  );
export async function calendar() {
  check(
    googleReady(),
    "Google Calendar credentials missing",
    503,
    "GOOGLE_CONFIG",
  );
  const { google } = await import("googleapis");
  const e = process.env;
  const auth = new google.auth.OAuth2(
    e.GOOGLE_CLIENT_ID,
    e.GOOGLE_CLIENT_SECRET,
    e.GOOGLE_REDIRECT_URI,
  );
  auth.setCredentials({ refresh_token: e.GOOGLE_REFRESH_TOKEN });
  return google.calendar({ version: "v3", auth }).events;
}
