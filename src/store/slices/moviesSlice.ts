import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Movie, MovieInput } from "@/types";
import {
  createMovieRequest,
  deleteMovieRequest,
  fetchMoviesRequest,
  updateMovieRequest,
} from "../api/moviesApi";
import { RequestStatus } from "../requestStatus";
import { catalogApi } from "../api/catalogApi";

// Página y filtros del listado paginado: se guardan aquí para conservarlos
// al volver desde el detalle o la edición.
export interface MoviesListQuery {
  page: number;
  search: string;
}

export interface MoviesState {
  items: Movie[];
  status: RequestStatus;
  error: string | null;
  listQuery: MoviesListQuery;
}

const initialState: MoviesState = {
  items: [],
  status: "idle",
  error: null,
  listQuery: { page: 1, search: "" },
};

export const fetchMovies = createAsyncThunk<Movie[]>(
  "moviesV1/fetchAll",
  () => fetchMoviesRequest()
);

// Las escrituras invalidan la caché de RTK Query para que listados y
// detalles se vuelvan a pedir actualizados.
const invalidateMovies = catalogApi.util.invalidateTags(["Movie"]);

export const createMovie = createAsyncThunk<Movie, MovieInput>(
  "moviesV1/create",
  async (input, { dispatch }) => {
    const movie = await createMovieRequest(input);
    dispatch(invalidateMovies);
    return movie;
  }
);

export const updateMovie = createAsyncThunk<
  { id: string; input: Partial<MovieInput> },
  { id: string; input: Partial<MovieInput> }
>("moviesV1/update", async ({ id, input }, { dispatch }) => {
  await updateMovieRequest(id, input);
  dispatch(invalidateMovies);
  return { id, input };
});

export const deleteMovie = createAsyncThunk<string, string>(
  "moviesV1/delete",
  async (id, { dispatch }) => {
    await deleteMovieRequest(id);
    dispatch(invalidateMovies);
    return id;
  }
);

const moviesSlice = createSlice({
  name: "moviesV1",
  initialState,
  reducers: {
    setMoviesListQuery: (state, action: PayloadAction<Partial<MoviesListQuery>>) => {
      state.listQuery = { ...state.listQuery, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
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
        // Solo si la colección completa ya estaba cargada.
        if (state.status === "succeeded") state.items.push(action.payload);
      })
      .addCase(updateMovie.fulfilled, (state, action) => {
        const { id, input } = action.payload;
        const index = state.items.findIndex((movie) => movie.id === id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...input };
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

export const { setMoviesListQuery } = moviesSlice.actions;

export default moviesSlice.reducer;

export const selectMovies = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.items;
export const selectMoviesStatus = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.status;
export const selectMoviesError = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.error;
export const selectMoviesListQuery = (state: { moviesV1: MoviesState }) =>
  state.moviesV1.listQuery;
