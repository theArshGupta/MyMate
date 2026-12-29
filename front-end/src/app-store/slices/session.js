import { createSlice } from "@reduxjs/toolkit";
import { restoreSession, changeSession } from "../thunks/session";
function ready(state, action) {
  state.user = action.payload;
  state.ready = true;
  state.failed = null;
}
const session = createSlice({
  name: "session",
  initialState: { user: null, ready: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, ready)
      .addCase(changeSession.fulfilled, ready)
      .addCase(restoreSession.rejected, (state, action) => {
        state.ready = false;
        state.failed = action.error;
      });
  },
});
export default session.reducer;
