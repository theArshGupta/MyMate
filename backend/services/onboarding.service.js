import { transaction } from "../config/db.js";
import { mine, edit } from "./mentor-profile.service.js";
import { manage } from "./service.service.js";
import { saveSchedule } from "./availability.service.js";
import { check } from "../utils/error.js";
export function onboard(user, { profile, service, schedule }) {
  return transaction(async (s) => {
    check(!(await mine(user, s)), "Already a mentor", 409, "EXISTS");
    check(
      profile.categories.includes(service.category),
      "Choose a selected category",
      400,
      "CATEGORY",
    );
    const p = await edit(user, { ...profile, published: true }, s);
    await manage(user, service, null, s);
    await saveSchedule(p._id, schedule, s);
    return p;
  });
}
