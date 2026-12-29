import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createConnection } from "node:net";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL("../bac-end/", import.meta.url));
let child;
let nextAttempt = 0;

export function startLocalApi() {
  if (process.env.NODE_ENV === "production" || !process.argv.includes("--with-api")) return;
  if (!existsSync(directory + "index.js") || child || Date.now() < nextAttempt) return;

  // Never launch a second copy if the developer already started the API.
  nextAttempt = Date.now() + 5000;
  const socket = createConnection(8080, "127.0.0.1");
  socket.once("connect", () => socket.end());
  socket.once("error", (error) => {
    if (error.code !== "ECONNREFUSED" || child) return;
    console.log("Starting local API on port 8080…");
    child = spawn(process.execPath, ["index.js"], {
      cwd: directory,
      stdio: "inherit",
      env: { ...process.env, PORT: "8080" },
    });
    child.on("error", console.error);
    child.once("close", () => {
      child = null;
      nextAttempt = Date.now() + 10000;
      console.warn("Local API stopped. Check the backend output above.");
    });
  });
}

function stop() {
  child?.kill("SIGTERM");
  process.exit();
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
