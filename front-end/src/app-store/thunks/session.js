import { createAsyncThunk } from "@reduxjs/toolkit";
import { request } from "../../services/http";
import { api } from "../api";
export const restoreSession = createAsyncThunk("session/restore", async () =>
  request("auth/me"),
);
export const changeSession = createAsyncThunk(
  "session/change",
  async ({ action, body }, tools) => {
    const user = await request("auth/" + action, body);
    tools.dispatch(api.util.resetApiState());
    return user;
  },
);
