import {
  fetchBooksPage,
  selectBooksPage,
  selectBooksPageStatus,
  selectBooksQuery,
  setBooksQuery,
  useV1Dispatch,
  useV1Selector,
} from "@/store";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDebouncedValue } from "./useDebouncedValue";

/**
 * Listado paginado de libros con búsqueda por título y filtro por repisa.
 * Página y filtros viven en el store para conservarse al volver desde el
 * detalle o la edición de un libro.
 */
export const usePaginatedBooks = () => {
  const dispatch = useV1Dispatch();
  const booksPage = useV1Selector(selectBooksPage);
  const status = useV1Selector(selectBooksPageStatus);
  const query = useV1Selector(selectBooksQuery);
  const { register, watch } = useForm({
    defaultValues: { search: query.search, shelf: query.shelf },
  });
  const [reloadKey, setReloadKey] = useState(0);

  const search = watch("search") ?? "";
  const shelf = watch("shelf") ?? "";
  const debouncedSearch = useDebouncedValue(search.trim());

  // Cambiar un filtro siempre regresa a la primera página.
  useEffect(() => {
    if (debouncedSearch === query.search && shelf === query.shelf) return;
    dispatch(setBooksQuery({ search: debouncedSearch, shelf, page: 1 }));
  }, [dispatch, debouncedSearch, shelf, query.search, query.shelf]);

  useEffect(() => {
    const request = dispatch(fetchBooksPage(query));
    return () => request.abort();
  }, [dispatch, query, reloadKey]);

  const goToPage = useCallback(
    (page: number) => {
      dispatch(setBooksQuery({ page }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [dispatch]
  );

  // Vuelve a pedir la página actual (p. ej. tras eliminar un libro).
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return {
    booksPage,
    isLoading: status === "loading" || status === "idle",
    register,
    search,
    goToPage,
    reload,
  };
};
