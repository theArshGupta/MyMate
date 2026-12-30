import { createServer } from "node:http";
import { app } from "./config/app.js";
import { connect, close } from "./config/db.js";
import { log, config } from "./config/env.js";
import { sockets } from "./config/socket.js";
import { startWorker } from "./services/worker.service.js";
const server = createServer(app);
await connect();
const stopSockets = sockets(server);
const stop = startWorker();
server.listen(config.port, "127.0.0.1", () =>
  log.info({ port: config.port }, "MyMate API listening"),
);
async function shutdown() {
  stop();
  await stopSockets();
  await close();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
