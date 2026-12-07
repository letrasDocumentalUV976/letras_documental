import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Book, BookInput } from "@/types";
import {
  createBookRequest,
  deleteBookRequest,
  fetchBooksRequest,
  updateBookRequest,
} from "../api/booksApi";
import { RequestStatus } from "../requestStatus";
import { catalogApi } from "../api/catalogApi";

// Página y filtros del listado paginado: se guardan aquí para conservarlos
// al volver desde el detalle o la edición.
export interface BooksListQuery {
  page: number;
  search: string;
  shelf: string;
}

export interface BooksState {
  items: Book[];
  status: RequestStatus;
  error: string | null;
  listQuery: BooksListQuery;
}

const initialState: BooksState = {
  items: [],
  status: "idle",
  error: null,
  listQuery: { page: 1, search: "", shelf: "" },
};

export const fetchBooks = createAsyncThunk<Book[]>(
  "booksV1/fetchAll",
  () => fetchBooksRequest()
);

// Las escrituras invalidan la caché de RTK Query para que listados y
// detalles se vuelvan a pedir actualizados.
const invalidateBooks = catalogApi.util.invalidateTags(["Book"]);

export const createBook = createAsyncThunk<Book, BookInput>(
  "booksV1/create",
  async (input, { dispatch }) => {
    const book = await createBookRequest(input);
    dispatch(invalidateBooks);
    return book;
  }
);

export const updateBook = createAsyncThunk<
  { id: string; input: Partial<BookInput> },
  { id: string; input: Partial<BookInput> }
>("booksV1/update", async ({ id, input }, { dispatch }) => {
  await updateBookRequest(id, input);
  dispatch(invalidateBooks);
  return { id, input };
});

export const deleteBook = createAsyncThunk<string, string>(
  "booksV1/delete",
  async (id, { dispatch }) => {
    await deleteBookRequest(id);
    dispatch(invalidateBooks);
    return id;
  }
);

const booksSlice = createSlice({
  name: "booksV1",
  initialState,
  reducers: {
    setBooksListQuery: (state, action: PayloadAction<Partial<BooksListQuery>>) => {
      state.listQuery = { ...state.listQuery, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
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
        // Solo si la colección completa ya estaba cargada.
        if (state.status === "succeeded") state.items.push(action.payload);
      })
      .addCase(updateBook.fulfilled, (state, action) => {
        const { id, input } = action.payload;
        const index = state.items.findIndex((book) => book.id === id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...input };
        }
      })
      .addCase(deleteBook.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter((book) => book.id !== action.payload);
      });
  },
});

export const { setBooksListQuery } = booksSlice.actions;

export default booksSlice.reducer;

export const selectBooks = (state: { booksV1: BooksState }) =>
  state.booksV1.items;
export const selectBooksStatus = (state: { booksV1: BooksState }) =>
  state.booksV1.status;
export const selectBooksError = (state: { booksV1: BooksState }) =>
  state.booksV1.error;
export const selectBooksListQuery = (state: { booksV1: BooksState }) =>
  state.booksV1.listQuery;
