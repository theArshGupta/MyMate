export function check(
  condition,
  message = "Access denied",
  status = 403,
  code = "FORBIDDEN",
) {
  if (!condition)
    throw Object.assign(new Error(message), { status, code, expose: true });
}
export function found(value) {
  check(value, "Resource not found", 404, "NOT_FOUND");
  return value;
}
