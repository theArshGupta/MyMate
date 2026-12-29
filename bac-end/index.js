import express from "express";
import { PORT } from "./config/env.js";
import { disconnect } from "./config/db.js";
import { secure } from "./config/security.js";
import { seedAdmin } from "./services/auth.service.js";
import { requestId } from "./middleware/requestId.js";
import { errors } from "./middleware/errors.js";
import { routes } from "./routes/index.js";
await seedAdmin();
const app = express();
app.use(requestId);
secure(app);
app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});
app.use("/api", routes);
app.use(errors);

export const server = app.listen(PORT, "127.0.0.1");
server.once("listening", () => {
  console.log("http://127.0.0.1:" + server.address().port);
});
server.once("error", async (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Run only one backend at a time.`);
  } else {
    console.error("Backend failed to listen:", error.message);
  }
  process.exitCode = 1;
  await disconnect();
});
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    server.close();
    await disconnect();
  });
