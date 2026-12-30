import { connect, close } from "../config/db.js";
import { reconcile } from "../services/payment.service.js";
try {
  await connect();
  await reconcile();
} finally {
  await close();
}
