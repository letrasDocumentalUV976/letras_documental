import { Book, BookInput, PaginatedResult, PaginationQuery } from "@/types";
import { requestJson } from "./httpClient";

const BOOKS_ENDPOINT = "/api/books";

export const fetchBooksRequest = () => requestJson<Book[]>(BOOKS_ENDPOINT);

export const fetchLoanedBookIdsRequest = () =>
  requestJson<string[]>(`${BOOKS_ENDPOINT}/loaned`);

export interface BooksPageQuery extends PaginationQuery {
  shelf?: string;
}

export const fetchBooksPageRequest = (
  query: BooksPageQuery,
  signal?: AbortSignal
) => {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.search) params.set("search", query.search);
  if (query.shelf) params.set("shelf", query.shelf);
  return requestJson<PaginatedResult<Book>>(`${BOOKS_ENDPOINT}?${params}`, { signal });
};

export const fetchBookByIdRequest = (id: string, signal?: AbortSignal) =>
  requestJson<Book>(`${BOOKS_ENDPOINT}/${encodeURIComponent(id)}`, { signal });

export const createBookRequest = (input: BookInput) =>
  requestJson<Book>(BOOKS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(input),
  });

export const updateBookRequest = (id: string, input: Partial<BookInput>) =>
  requestJson<null>(`${BOOKS_ENDPOINT}/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });

export const deleteBookRequest = (id: string) =>
  requestJson<null>(`${BOOKS_ENDPOINT}/${id}`, { method: "DELETE" });
