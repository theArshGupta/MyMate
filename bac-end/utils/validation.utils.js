import { ObjectId } from "mongodb";
export function check(ok, message = "Check your details.", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export function text(value, max = 120) {
  check(typeof value === "string" && value.trim() && value.length <= max);
  return value.trim();
}
export function email(value) {
  const result = text(value, 254).toLowerCase();
  check(/^\S+@\S+\.\S+$/.test(result), "Enter a valid email.");
  return result;
}
export function id(value) {
  check(typeof value === "string" && ObjectId.isValid(value));
  return new ObjectId(value);
}
