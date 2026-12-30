export const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(value / 100);
export const date = (
  v,
  timeZone,
  format = {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  },
) => new Date(v).toLocaleString("en-IN", { timeZone, ...format });
export const tags = (s) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export const params = (obj) =>
  new URLSearchParams(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== "" && v !== false,
    ),
  ).toString();
export const label = (s) => s.replaceAll("_", " ").toLowerCase();
