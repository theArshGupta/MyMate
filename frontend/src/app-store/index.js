import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api";
import ui from "./slices/ui";
export const store = configureStore({
  reducer: { ui, [api.reducerPath]: api.reducer },
  middleware: (get) => get().concat(api.middleware),
});
