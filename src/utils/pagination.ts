import { PaginatedResult } from "@/types";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 48;

const toPositiveInt = (value: string | null, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const parsePaginationParams = (searchParams: URLSearchParams) => ({
  page: toPositiveInt(searchParams.get("page"), 1),
  limit: Math.min(
    toPositiveInt(searchParams.get("limit"), DEFAULT_PAGE_SIZE),
    MAX_PAGE_SIZE
  ),
  search: (searchParams.get("search") ?? "").trim().toLowerCase(),
});

export const matchesSearch = (value: string | undefined, search: string) =>
  !search || (value ?? "").toLowerCase().includes(search);

// Si la página pedida ya no existe (p. ej. tras eliminar el último elemento),
// se devuelve la última disponible.
export const paginate = <T>(
  items: T[],
  page: number,
  limit: number
): PaginatedResult<T> => {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * limit;

  return {
    items: items.slice(start, start + limit),
    page: currentPage,
    limit,
    total,
    totalPages,
  };
};
