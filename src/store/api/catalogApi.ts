import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Book, Movie, PaginatedResult } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/utils/pagination";

export interface BooksPageArgs {
  page: number;
  search: string;
  shelf: string;
}

export interface MoviesPageArgs {
  page: number;
  search: string;
}

// Lecturas del catálogo (libros y películas) con caché de RTK Query.
// Las rutas responden { message, data }: transformResponse se queda con data.
export const catalogApi = createApi({
  reducerPath: "catalogApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Book", "Movie"],
  endpoints: (build) => ({
    getBooksPage: build.query<PaginatedResult<Book>, BooksPageArgs>({
      query: ({ page, search, shelf }) => ({
        url: "books",
        params: {
          page,
          limit: DEFAULT_PAGE_SIZE,
          search: search || undefined,
          shelf: shelf || undefined,
        },
      }),
      transformResponse: (response: { data: PaginatedResult<Book> }) =>
        response.data,
      providesTags: ["Book"],
    }),
    getBook: build.query<Book, string>({
      query: (id) => `books/${encodeURIComponent(id)}`,
      transformResponse: (response: { data: Book }) => response.data,
      providesTags: ["Book"],
    }),
    getMoviesPage: build.query<PaginatedResult<Movie>, MoviesPageArgs>({
      query: ({ page, search }) => ({
        url: "movies",
        params: {
          page,
          limit: DEFAULT_PAGE_SIZE,
          search: search || undefined,
        },
      }),
      transformResponse: (response: { data: PaginatedResult<Movie> }) =>
        response.data,
      providesTags: ["Movie"],
    }),
    getMovie: build.query<Movie, string>({
      query: (id) => `movies/${encodeURIComponent(id)}`,
      transformResponse: (response: { data: Movie }) => response.data,
      providesTags: ["Movie"],
    }),
  }),
});

export const {
  useGetBooksPageQuery,
  useGetBookQuery,
  useGetMoviesPageQuery,
  useGetMovieQuery,
} = catalogApi;
