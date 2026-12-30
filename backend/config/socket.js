import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import { config, log } from "./env.js";
import { authenticate } from "../services/auth.service.js";
import notifications from "../data/notification.repository.js";
export function sockets(server) {
  const io = new Server(server, {
    cors: { origin: config.origin, credentials: true },
    allowRequest: (req, cb) =>
      cb(null, !req.headers.origin || req.headers.origin === config.origin),
  });
  io.engine.use(cookieParser());
  io.use(async (socket, next) => {
    try {
      const token = socket.request.cookies.mm_session;
      const user = token && (await authenticate(token));
      if (!user) return next(Error("Unauthorized"));
      socket.data.uid = user._id;
      socket.join(user._id);
      next();
    } catch {
      next(Error("Unauthorized"));
    }
  });
  const stream = notifications.watch();
  stream.on("change", (change) => {
    if (change.fullDocument) io.to(change.fullDocument.user).emit("refresh");
  });
  stream.on("error", (e) =>
    log.warn({ error: e.name }, "Notifications using polling fallback"),
  );
  return async () => {
    io.close();
    await stream.close();
  };
}
