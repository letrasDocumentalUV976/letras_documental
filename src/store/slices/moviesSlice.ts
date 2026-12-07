import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Movie, MovieInput, PaginatedResult } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/utils/pagination";
import {
  createMovieRequest,
  deleteMovieRequest,
  fetchMoviesPageRequest,
  fetchMoviesRequest,
  updateMovieRequest,
} from "../api/moviesApi";
import { RequestStatus } from "../requestStatus";

export interface MoviesQuery {
  page: number;
  search: string;
}

// Estado de la vista paginada: se guarda aparte de `items` (colección completa)
// para no romper las vistas que aún necesitan todos los registros.
export interface MoviesPageState {
  data: PaginatedResult<Movie>;
  query: MoviesQuery;
  status: RequestStatus;
  error: string | null;
  requestId: string | null;
}

export interface MoviesState {
  items: Movie[];
  status: RequestStatus;
  error: string | null;
  paged: MoviesPageState;
}

const initialState: MoviesState = {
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
    query: { page: 1, search: "" },
    status: "idle",
    error: null,
    requestId: null,
  },
};

export const fetchMovies = createAsyncThunk<Movie[]>(
  "moviesV1/fetchAll",
  () => fetchMoviesRequest()
);

export const fetchMoviesPage = createAsyncThunk<PaginatedResult<Movie>, MoviesQuery>(
  "moviesV1/fetchPage",
  (query, { signal }) =>
    fetchMoviesPageRequest({ ...query, limit: DEFAULT_PAGE_SIZE }, signal)
);

export const createMovie = createAsyncThunk<Movie, MovieInput>(
  "moviesV1/create",
  (input) => createMovieRequest(input)
);

export const updateMovie = createAsyncThunk<
  { id: string; input: Partial<MovieInput> },
  { id: string; input: Partial<MovieInput> }
>("moviesV1/update", async ({ id, input }) => {
  await updateMovieRequest(id, input);
  return { id, input };
});

export const deleteMovie = createAsyncThunk<string, string>(
  "moviesV1/delete",
  async (id) => {
    await deleteMovieRequest(id);
    return id;
  }
);

const moviesSlice = createSlice({
  name: "moviesV1",
  initialState,
  reducers: {
    setMoviesQuery: (state, action: PayloadAction<Partial<MoviesQuery>>) => {
      state.paged.query = { ...state.paged.query, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMoviesPage.pending, (state, action) => {
        state.paged.status = "loading";
        state.paged.error = null;
        state.paged.requestId = action.meta.requestId;
      })
      .addCase(fetchMoviesPage.fulfilled, (state, action) => {
        // Solo se acepta la respuesta más reciente (búsquedas rápidas).
        if (state.paged.requestId !== action.meta.requestId) return;
        state.paged.status = "succeeded";
        state.paged.data = action.payload;
        state.paged.query.page = action.payload.page;
      })
      .addCase(fetchMoviesPage.rejected, (state, action) => {
        if (state.paged.requestId !== action.meta.requestId) return;
        if (action.meta.aborted) return;
        state.paged.status = "failed";
        state.paged.error = action.error.message ?? "Failed to fetch movies";
      })
      .addCase(fetchMovies.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchMovies.fulfilled,
        (state, action: PayloadAction<Movie[]>) => {
          state.status = "succeeded";
          state.items = action.payload;
        }
      )
      .addCase(fetchMovies.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Failed to fetch movies";
      })
      .addCase(createMovie.fulfilled, (state, action: PayloadAction<Movie>) => {
        if (state.status === "succeeded") state.items.push(action.payload);
      })
      .addCase(updateMovie.fulfilled, (state, action) => {
        const { id, input } = action.payload;
        const index = state.items.findIndex((movie) => movie.id === id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...input };
        }
        const pagedIndex = state.paged.data.items.findIndex(
          (movie) => movie.id === id
        );
        if (pagedIndex !== -1) {
          state.paged.data.items[pagedIndex] = {
            ...state.paged.data.items[pagedIndex],
            ...input,
          };
        }
      })
      .addCase(
        deleteMovie.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.items = state.items.filter(
            (movie) => movie.id !== action.payload
          );
        }
      );
  },
});

export const { setMoviesQuery } = moviesSlice.actions;

export default moviesSlice.reducer;

export const selectMovies = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.items;
export const selectMoviesStatus = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.status;
export const selectMoviesError = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.error;
export const selectMoviesPage = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.paged.data;
export const selectMoviesPageStatus = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.paged.status;
export const selectMoviesQuery = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.paged.query;

// Busca el registro entre lo que ya se descargó (colección completa o página
// actual) para no volver a pedirlo al abrir su detalle o edición.
export const selectCachedMovie = (
  state: { moviesV1: MoviesState },
  id: string | undefined
) =>
  id
    ? state.moviesV1.items.find((movie) => movie.id === id) ??
      state.moviesV1.paged.data.items.find((movie) => movie.id === id)
    : undefined;
