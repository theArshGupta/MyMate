import { users } from "../models/user.model.js";
import { SAMPLES, ROLES } from "../data/experts.js";
import { text, check, id } from "../utils/validation.utils.js";
export function profile(data) {
  const { skills, fee, years, hours, alumni } = data;
  check(
    Number.isInteger(fee) &&
      fee >= 100 &&
      fee <= 50000 &&
      Number.isInteger(years) &&
      years >= 0 &&
      years <= 80,
    "Check your fee and experience.",
  );
  check(
    Array.isArray(skills) &&
      skills.length &&
      skills.every((n) => Number.isInteger(n) && ROLES[n]),
    "Select at least one role.",
  );
  check(
    Array.isArray(hours) && hours.every((n) => [10, 14, 17, 19].includes(n)),
    "Invalid availability.",
  );
  return {
    skills: [...new Set(skills)],
    hours: [...new Set(hours)],
    fee,
    years,
    alumni: alumni === true,
    topic: text(data.topic, 300),
    company: text(data.company),
  };
}
function card(user) {
  return { id: String(user._id), name: user.name, ...user.profile };
}
export async function directory() {
  const list = await users.find({ role: "expert" }).toArray();
  return process.env.SAMPLE_PROFILES === "false"
    ? list.map(card)
    : [...list.map(card), ...SAMPLES];
}
export async function findExpert(key) {
  if (
    process.env.SAMPLE_PROFILES !== "false" &&
    Number.isInteger(key) &&
    SAMPLES[key]
  )
    return SAMPLES[key];
  const user = await users.findOne({ _id: id(key), role: "expert" });
  check(user, "Expert not found.", 404);
  return card(user);
}
