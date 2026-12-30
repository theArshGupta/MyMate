import notifications from "../data/notification.repository.js";
import { list } from "../utils/validation.js";
import { found } from "../utils/error.js";
export async function history(user, f) {
  return {
    ...(await list(notifications, { user }, f)),
    unread: await notifications.count({ user, read: false }),
  };
}
export async function read(user, _id) {
  if (_id)
    return found(await notifications.update({ _id, user }, { read: true }));
  return notifications.readAll(user);
}
