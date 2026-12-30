import { test, expect } from "vitest";
import { config, databaseName } from "../config/env.js";
test("development signing key and default timezone", () => {
  expect(config.secret.length).toBeGreaterThanOrEqual(32);
  expect(config.zone).toBe("Asia/Kolkata");
});
test("cluster-only URI avoids the old default database and preserves explicit names", () => {
  expect(databaseName("mongodb+srv://example.test/?retryWrites=true")).toBe("mymate_demo");
  expect(databaseName("mongodb://localhost:27017")).toBe("mymate_demo");
  expect(databaseName("mongodb+srv://example.test/team?retryWrites=true")).toBeUndefined();
  expect(databaseName("mongodb+srv://example.test/", " shared ")).toBe("shared");
  expect(databaseName(undefined, "shared")).toBeUndefined();
});
