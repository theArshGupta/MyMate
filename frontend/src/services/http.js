import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
export const baseQuery = fetchBaseQuery({
  baseUrl: "/api/v1/",
  credentials: "include",
  headers: { "x-mymate": "1" },
  timeout: 25000,
});
