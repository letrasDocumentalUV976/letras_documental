import { selectCachedBook, useV1Selector } from "@/store";
import { fetchBookByIdRequest } from "@/store/api/booksApi";
import { useItemById } from "./useItemById";

export const useBookById = (id: string | undefined) => {
  const cached = useV1Selector((state) => selectCachedBook(state, id));
  const { item, isLoading } = useItemById(id, cached, fetchBookByIdRequest);
  return { book: item, isLoading };
};
