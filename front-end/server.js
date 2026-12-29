import express from "express";
import { startLocalApi } from "./local-api.js";
import { request } from "node:http";
import { fileURLToPath } from "node:url";

const app = express();
const assets = fileURLToPath(new URL("./public/", import.meta.url));
app.disable("x-powered-by");

// Forward API responses, including session cookies, without changing the browser origin.
app.use("/api", (req, res) => {
  const proxy = request({
    hostname: "127.0.0.1",
    port: 8080,
    path: req.originalUrl,
    method: req.method,
    headers: { ...req.headers, host: "127.0.0.1:8080" },
  }, (response) => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  proxy.on("error", (error) => {
    if (error.code === "ECONNREFUSED") startLocalApi();
    if (!res.headersSent) res.status(502).json({ message: "Waiting for the backend on port 8080." });
  });
  req.pipe(proxy);
});

app.use(express.static(assets));
app.get("/{*path}", (req, res) => res.sendFile(assets + "index.html"));
app.listen(3000, "127.0.0.1", () => {
  console.log("Frontend: http://127.0.0.1:3000");
  startLocalApi();
});
