import { logError } from "../config/logger.js";
export function errors(error, req, res, next) {
  if (error.code === 11000)
    return res
      .status(409)
      .json({ message: "Email or time slot already taken." });
  if (!error.status) logError(error, req.id);
  res.status(error.status || 500).json({
    message: error.type
      ? "Invalid request"
      : error.status
        ? error.message
        : "Unable to complete request.",
  });
}
