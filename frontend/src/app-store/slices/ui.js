import { createSlice } from "@reduxjs/toolkit";
const ui = createSlice({
  name: "ui",
  initialState: { toast: null },
  reducers: {
    message(state, { payload }) {
      state.toast = payload;
    },
  },
});
export const { message } = ui.actions;
export default ui.reducer;
