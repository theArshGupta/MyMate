import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
export const ROOT = fileURLToPath(new URL("../", import.meta.url));
if (existsSync(ROOT + ".env"))
  process.loadEnvFile(ROOT + ".env");
export const PORT = Number(process.env.PORT || 8080);
