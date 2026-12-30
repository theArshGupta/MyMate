import Razorpay from "razorpay";
import { configured } from "./env.js";
import { check } from "../utils/error.js";
export const ready = () =>
  configured(
    "RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "RAZORPAY_WEBHOOK_SECRET",
  ) && process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_");
export function gateway() {
  check(
    ready(),
    "Configure Razorpay test keys and webhook secret in backend/.env",
    503,
    "RAZORPAY_CONFIG",
  );
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}
