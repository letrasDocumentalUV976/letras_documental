export type FirestoreId = string;

export type DateString = string;

export type CreateInput<T extends { id: FirestoreId }> = Omit<T, "id">;

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page: number;
  limit: number;
  search?: string;
}
