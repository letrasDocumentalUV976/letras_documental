import { selectCachedMovie, useV1Selector } from "@/store";
import { fetchMovieByIdRequest } from "@/store/api/moviesApi";
import { useItemById } from "./useItemById";

export const useMovieById = (id: string | undefined) => {
  const cached = useV1Selector((state) => selectCachedMovie(state, id));
  const { item, isLoading } = useItemById(id, cached, fetchMovieByIdRequest);
  return { movie: item, isLoading };
};
