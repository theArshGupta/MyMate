import model from "../models/notification.model.js";
import { repository } from "./repository.js";
const notifications = repository(model);
export default notifications;
notifications.readAll = (user) =>
  model.updateMany({ user, read: false }, { read: true });
notifications.watch = () =>
  model.watch([{ $match: { operationType: { $in: ["insert", "update"] } } }], {
    fullDocument: "updateLookup",
  });
