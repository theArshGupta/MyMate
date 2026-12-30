import multer from "multer";
import { check } from "../utils/error.js";
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 12, fieldSize: 16000 },
  fileFilter(req, file, done) {
    try {
      check(
        file.mimetype === "application/pdf" &&
          /\.pdf$/i.test(file.originalname),
        "Please upload a PDF",
        400,
        "PDF",
      );
      done(null, true);
    } catch (e) {
      done(e);
    }
  },
}).single("resume");
