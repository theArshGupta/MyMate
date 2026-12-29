import { Router } from "express";
import {
  current,
  signIn,
  signUp,
  logout,
} from "../controllers/auth.controller.js";
export const auth = Router();
auth.get("/me", current);
auth.post("/login", signIn);
auth.post("/register", signUp);
auth.post("/logout", logout);
