import {
  selectBooksListQuery,
  setBooksListQuery,
  useGetBooksPageQuery,
  useV1Dispatch,
  useV1Selector,
} from "@/store";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDebouncedValue } from "./useDebouncedValue";

// Listado paginado de libros con búsqueda por título y filtro por repisa.
export const usePaginatedBooks = () => {
  const dispatch = useV1Dispatch();
  const listQuery = useV1Selector(selectBooksListQuery);
  const { register, watch } = useForm({
    defaultValues: { search: listQuery.search, shelf: listQuery.shelf },
  });

  const search = watch("search") ?? "";
  const shelf = watch("shelf") ?? "";
  const debouncedSearch = useDebouncedValue(search.trim());

  // Cambiar un filtro siempre regresa a la primera página.
  useEffect(() => {
    if (debouncedSearch === listQuery.search && shelf === listQuery.shelf) return;
    dispatch(setBooksListQuery({ search: debouncedSearch, shelf, page: 1 }));
  }, [dispatch, debouncedSearch, shelf, listQuery.search, listQuery.shelf]);

  const { data, isFetching } = useGetBooksPageQuery(listQuery);

  const goToPage = (page: number) => {
    dispatch(setBooksListQuery({ page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return { data, isLoading: isFetching, register, search, goToPage };
};
