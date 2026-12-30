import { identifier } from "../utils/validation.js";
export const body = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body);
  next();
};
export const query = (schema) => (req, res, next) => {
  req.filters = schema.parse(req.query);
  next();
};
export const validId = (req, res, next, value) => {
  identifier.parse(value);
  next();
};
