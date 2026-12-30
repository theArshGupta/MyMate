import { google } from "googleapis";
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { root, configured } from "../config/env.js";
const e = process.env;
if (
  !configured("GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI")
)
  throw Error(
    "Set OAuth client ID, secret and loopback redirect in backend/.env",
  );
const uri = new URL(e.GOOGLE_REDIRECT_URI);
if (uri.hostname !== "127.0.0.1" || !uri.port || uri.protocol !== "http:")
  throw Error("Use a loopback HTTP URL with a port");
const auth = new google.auth.OAuth2(
  e.GOOGLE_CLIENT_ID,
  e.GOOGLE_CLIENT_SECRET,
  uri.href,
);
const state = randomUUID();
const server = createServer(async (req, res) => {
  const url = new URL(req.url, uri);
  if (
    url.pathname !== uri.pathname ||
    url.searchParams.get("state") !== state
  ) {
    res.writeHead(400);
    res.end("Invalid OAuth state");
    return;
  }
  try {
    const { tokens } = await auth.getToken(url.searchParams.get("code"));
    if (!tokens.refresh_token) throw Error("No refresh token");
    const path = root + ".env";
    const current = await readFile(path, "utf8");
    const value = "GOOGLE_REFRESH_TOKEN=" + tokens.refresh_token;
    await writeFile(
      path,
      /^GOOGLE_REFRESH_TOKEN=.*$/m.test(current)
        ? current.replace(/^GOOGLE_REFRESH_TOKEN=.*$/m, () => value)
        : current + "\n" + value + "\n",
      { mode: 0o600 },
    );
    res.end("Calendar authorization saved. Close this tab and restart MyMate.");
  } catch {
    res.writeHead(400);
    res.end(
      "Authorization failed. Check OAuth consent, account and redirect settings.",
    );
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
server.listen(+uri.port, uri.hostname, () =>
  console.log(
    "Open this URL in the organizer browser:\n" +
      auth.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        state,
        scope: ["https://www.googleapis.com/auth/calendar.events.owned"],
      }),
  ),
);
setTimeout(() => server.close(), 300000).unref();
