import { createApi } from "@reduxjs/toolkit/query/react";
import { request } from "../../services/http";
export const api = createApi({
  baseQuery: async ({ path, body }) => {
    try {
      return { data: await request(path, body) };
    } catch (error) {
      return { error: { message: error.message } };
    }
  },
  tagTypes: ["Catalog", "Schedule", "Admin"],
  endpoints: (build) => ({
    catalog: build.query({
      query: () => ({ path: "catalog" }),
      providesTags: ["Catalog"],
    }),
    bookings: build.query({
      query: () => ({ path: "bookings" }),
      providesTags: ["Schedule"],
    }),
    overview: build.query({
      query: () => ({ path: "admin" }),
      providesTags: ["Admin"],
    }),
    save: build.mutation({
      query: ({ path, body }) => ({ path, body }),
      invalidatesTags: ["Schedule", "Catalog", "Admin"],
    }),
  }),
});
export const {
  useCatalogQuery,
  useBookingsQuery,
  useOverviewQuery,
  useSaveMutation,
} = api;
