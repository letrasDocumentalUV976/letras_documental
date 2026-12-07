import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Book, BookInput, PaginatedResult } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/utils/pagination";
import {
  createBookRequest,
  deleteBookRequest,
  fetchBooksPageRequest,
  fetchBooksRequest,
  updateBookRequest,
} from "../api/booksApi";
import { RequestStatus } from "../requestStatus";

export interface BooksQuery {
  page: number;
  search: string;
  shelf: string;
}

// Estado de la vista paginada: se guarda aparte de `items` (colección completa)
// para no romper las vistas que aún necesitan todos los registros.
export interface BooksPageState {
  data: PaginatedResult<Book>;
  query: BooksQuery;
  status: RequestStatus;
  error: string | null;
  requestId: string | null;
}

export interface BooksState {
  items: Book[];
  status: RequestStatus;
  error: string | null;
  paged: BooksPageState;
}

const initialState: BooksState = {
  items: [],
  status: "idle",
  error: null,
  paged: {
    data: {
      items: [],
      page: 1,
      limit: DEFAULT_PAGE_SIZE,
      total: 0,
      totalPages: 1,
    },
    query: { page: 1, search: "", shelf: "" },
    status: "idle",
    error: null,
    requestId: null,
  },
};

export const fetchBooks = createAsyncThunk<Book[]>(
  "booksV1/fetchAll",
  () => fetchBooksRequest()
);

export const fetchBooksPage = createAsyncThunk<PaginatedResult<Book>, BooksQuery>(
  "booksV1/fetchPage",
  (query, { signal }) =>
    fetchBooksPageRequest({ ...query, limit: DEFAULT_PAGE_SIZE }, signal)
);

export const createBook = createAsyncThunk<Book, BookInput>(
  "booksV1/create",
  (input) => createBookRequest(input)
);

export const updateBook = createAsyncThunk<
  { id: string; input: Partial<BookInput> },
  { id: string; input: Partial<BookInput> }
>("booksV1/update", async ({ id, input }) => {
  await updateBookRequest(id, input);
  return { id, input };
});

export const deleteBook = createAsyncThunk<string, string>(
  "booksV1/delete",
  async (id) => {
    await deleteBookRequest(id);
    return id;
  }
);

const booksSlice = createSlice({
  name: "booksV1",
  initialState,
  reducers: {
    setBooksQuery: (state, action: PayloadAction<Partial<BooksQuery>>) => {
      state.paged.query = { ...state.paged.query, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooksPage.pending, (state, action) => {
        state.paged.status = "loading";
        state.paged.error = null;
        state.paged.requestId = action.meta.requestId;
      })
      .addCase(fetchBooksPage.fulfilled, (state, action) => {
        // Solo se acepta la respuesta más reciente (búsquedas rápidas).
        if (state.paged.requestId !== action.meta.requestId) return;
        state.paged.status = "succeeded";
        state.paged.data = action.payload;
        state.paged.query.page = action.payload.page;
      })
      .addCase(fetchBooksPage.rejected, (state, action) => {
        if (state.paged.requestId !== action.meta.requestId) return;
        if (action.meta.aborted) return;
        state.paged.status = "failed";
        state.paged.error = action.error.message ?? "Failed to fetch books";
      })
      .addCase(fetchBooks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action: PayloadAction<Book[]>) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to fetch books";
      })
      .addCase(createBook.fulfilled, (state, action: PayloadAction<Book>) => {
        if (state.status === "succeeded") state.items.push(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        const { id, input } = action.payload;
        const index = state.items.findIndex((book) => book.id === id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...input };
        }
        const pagedIndex = state.paged.data.items.findIndex(
          (book) => book.id === id
        );
        if (pagedIndex !== -1) {
          state.paged.data.items[pagedIndex] = {
            ...state.paged.data.items[pagedIndex],
            ...input,
          };
        }
      })
      .addCase(deleteBook.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter((book) => book.id !== action.payload);
      });
  },
});

export const { setBooksQuery } = booksSlice.actions;

export default booksSlice.reducer;

export const selectBooks = (state: { booksV1: BooksState }) =>
  state.booksV1.items;
export const selectBooksStatus = (state: { booksV1: BooksState }) =>
  state.booksV1.status;
export const selectBooksError = (state: { booksV1: BooksState }) =>
  state.booksV1.error;
export const selectBooksPage = (state: { booksV1: BooksState }) =>
  state.booksV1.paged.data;
export const selectBooksPageStatus = (state: { booksV1: BooksState }) =>
  state.booksV1.paged.status;
export const selectBooksQuery = (state: { booksV1: BooksState }) =>
  state.booksV1.paged.query;

// Busca el registro entre lo que ya se descargó (colección completa o página
// actual) para no volver a pedirlo al abrir su detalle o edición.
export const selectCachedBook = (
  state: { booksV1: BooksState },
  id: string | undefined
) =>
  id
    ? state.booksV1.items.find((book) => book.id === id) ??
      state.booksV1.paged.data.items.find((book) => book.id === id)
    : undefined;
