import {
  selectMoviesListQuery,
  setMoviesListQuery,
  useGetMoviesPageQuery,
  useV1Dispatch,
  useV1Selector,
} from "@/store";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDebouncedValue } from "./useDebouncedValue";

// Listado paginado de películas con búsqueda por título.
export const usePaginatedMovies = () => {
  const dispatch = useV1Dispatch();
  const listQuery = useV1Selector(selectMoviesListQuery);
  const { register, watch } = useForm({
    defaultValues: { search: listQuery.search },
  });

  const search = watch("search") ?? "";
  const debouncedSearch = useDebouncedValue(search.trim());

  // Cambiar la búsqueda siempre regresa a la primera página.
  useEffect(() => {
    if (debouncedSearch === listQuery.search) return;
    dispatch(setMoviesListQuery({ search: debouncedSearch, page: 1 }));
  }, [dispatch, debouncedSearch, listQuery.search]);

  const { data, isFetching } = useGetMoviesPageQuery(listQuery);

  const goToPage = (page: number) => {
    dispatch(setMoviesListQuery({ page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return { data, isLoading: isFetching, register, search, goToPage };
};
