import { configureStore } from "@reduxjs/toolkit";
import session from "./slices/session";
import { api } from "./api";
export const store = configureStore({
  reducer: { session, [api.reducerPath]: api.reducer },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});
