import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "../../services/http";
export const api = createApi({
  baseQuery,
  tagTypes: ["Data", "Alerts"],
  endpoints: (builder) => ({
    read: builder.query({
      query: (path) => path,
      transformResponse: (r) => r.data,
      providesTags: (_, __, path) =>
        path.startsWith("notifications") ? ["Alerts"] : ["Data"],
    }),
    write: builder.mutation({
      query: ({ url, method = "POST", body }) => ({ url, method, body }),
      transformResponse: (r) => r.data,
      invalidatesTags: (_, err) => (err ? [] : ["Data", "Alerts"]),
    }),
  }),
});
export const { useReadQuery: useRead, useWriteMutation } = api;
