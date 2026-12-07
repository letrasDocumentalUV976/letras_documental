import {
  fetchMoviesPage,
  selectMoviesPage,
  selectMoviesPageStatus,
  selectMoviesQuery,
  setMoviesQuery,
  useV1Dispatch,
  useV1Selector,
} from "@/store";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDebouncedValue } from "./useDebouncedValue";

/**
 * Listado paginado de películas con búsqueda por título.
 * Página y búsqueda viven en el store para conservarse al volver desde el
 * detalle o la edición de una película.
 */
export const usePaginatedMovies = () => {
  const dispatch = useV1Dispatch();
  const moviesPage = useV1Selector(selectMoviesPage);
  const status = useV1Selector(selectMoviesPageStatus);
  const query = useV1Selector(selectMoviesQuery);
  const { register, watch } = useForm({
    defaultValues: { search: query.search },
  });
  const [reloadKey, setReloadKey] = useState(0);

  const search = watch("search") ?? "";
  const debouncedSearch = useDebouncedValue(search.trim());

  // Cambiar la búsqueda siempre regresa a la primera página.
  useEffect(() => {
    if (debouncedSearch === query.search) return;
    dispatch(setMoviesQuery({ search: debouncedSearch, page: 1 }));
  }, [dispatch, debouncedSearch, query.search]);

  useEffect(() => {
    const request = dispatch(fetchMoviesPage(query));
    return () => request.abort();
  }, [dispatch, query, reloadKey]);

  const goToPage = useCallback(
    (page: number) => {
      dispatch(setMoviesQuery({ page }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [dispatch]
  );

  // Vuelve a pedir la página actual (p. ej. tras eliminar una película).
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return {
    moviesPage,
    isLoading: status === "loading" || status === "idle",
    register,
    search,
    goToPage,
    reload,
  };
};
