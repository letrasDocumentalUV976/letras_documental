import { Movie, MovieInput, PaginatedResult, PaginationQuery } from "@/types";
import { requestJson } from "./httpClient";

const MOVIES_ENDPOINT = "/api/movies";

export const fetchMoviesRequest = () => requestJson<Movie[]>(MOVIES_ENDPOINT);

export type MoviesPageQuery = PaginationQuery;

export const fetchMoviesPageRequest = (
  query: MoviesPageQuery,
  signal?: AbortSignal
) => {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.search) params.set("search", query.search);
  return requestJson<PaginatedResult<Movie>>(`${MOVIES_ENDPOINT}?${params}`, { signal });
};

export const fetchMovieByIdRequest = (id: string, signal?: AbortSignal) =>
  requestJson<Movie>(`${MOVIES_ENDPOINT}/${encodeURIComponent(id)}`, { signal });

export const createMovieRequest = (input: MovieInput) =>
  requestJson<Movie>(MOVIES_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(input),
  });

export const updateMovieRequest = (id: string, input: Partial<MovieInput>) =>
  requestJson<null>(`${MOVIES_ENDPOINT}/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });

export const deleteMovieRequest = (id: string) =>
  requestJson<null>(`${MOVIES_ENDPOINT}/${id}`, { method: "DELETE" });
