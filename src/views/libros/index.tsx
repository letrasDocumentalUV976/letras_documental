"use client";

import CardBook from "@/component/CardBook";
import { SHELF_OPTIONS } from "@/constants/shelves";
import LinkButton from "@/component/LinkButton/LinkButton";
import TextField from "@/component/TextField/TextField";
import SelectField from "@/component/SelectField/SelectField";
import { Book } from "@/types";
import {
  deleteBook,
  fetchBooksPage,
  fetchLoans,
  selectBooksPage,
  selectBooksPageStatus,
  selectBooksQuery,
  selectLoans,
  selectLoansStatus,
  setBooksQuery,
  useV1Dispatch,
  useV1Selector,
} from "@/store";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { MdModeEditOutline, MdDelete } from "react-icons/md";
import Loading from "@/component/Loader/Loader";
import Empty from "@/component/Empty/Empty";
import ConfirmModal from "@/component/ConfirmModal/ConfirmModal";
import Pagination from "@/component/Pagination/Pagination";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const Index = () => {
  const dispatch = useV1Dispatch();
  const booksPage = useV1Selector(selectBooksPage);
  const booksStatus = useV1Selector(selectBooksPageStatus);
  const query = useV1Selector(selectBooksQuery);
  const loans = useV1Selector(selectLoans);
  const loansStatus = useV1Selector(selectLoansStatus);
  const router = useRouter();
  // Los filtros se restauran desde el store para conservar página y búsqueda
  // al volver desde el detalle o la edición de un libro.
  const { register, watch } = useForm({
    defaultValues: { search: query.search, shelf: query.shelf },
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Book | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const shelfOptions = SHELF_OPTIONS;

  const search = watch("search") ?? "";
  const shelfFilter = watch("shelf") ?? "";
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    if (loansStatus === "idle") dispatch(fetchLoans());
  }, [dispatch, loansStatus]);

  // Cambiar un filtro siempre regresa a la primera página.
  useEffect(() => {
    if (debouncedSearch === query.search && shelfFilter === query.shelf) return;
    dispatch(
      setBooksQuery({ search: debouncedSearch, shelf: shelfFilter, page: 1 })
    );
  }, [dispatch, debouncedSearch, shelfFilter, query.search, query.shelf]);

  useEffect(() => {
    const request = dispatch(fetchBooksPage(query));
    return () => request.abort();
  }, [dispatch, query, reloadKey]);

  const books = booksPage.items;

  const handlePageChange = (page: number) => {
    dispatch(setBooksQuery({ page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loanedBookIds = useMemo(
    () =>
      new Set(
        loans
          .filter((loan) => loan.status === "Loaned")
          .map((loan) => loan.book.id)
      ),
    [loans]
  );

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const book = pendingDelete;

    setDeletingId(book.id);
    dispatch(deleteBook(book.id))
      .unwrap()
      .then(() => {
        toast.success("Libro eliminado correctamente");
        // Recarga la página actual para rellenar el hueco del libro eliminado.
        setReloadKey((key) => key + 1);
      })
      .catch((error) => {
        const message =
          error && typeof error === "object" && "message" in error
            ? (error as { message: string }).message
            : null;
        toast.error(message || "Error al eliminar el libro");
      })
      .finally(() => {
        setDeletingId(null);
        setPendingDelete(null);
      });
  };

  const isLoading = booksStatus === "loading" || booksStatus === "idle";

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Libros</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:flex-1 lg:w-[280px] lg:flex-none">
            <TextField
              label="Búsqueda"
              placeholder="Buscar por título..."
              value={search}
              type="text"
              isLabel={false}
              {...register("search")}
            />
          </div>
          <div className="w-full sm:w-[200px] sm:shrink-0">
            <SelectField
              placeholder="Todas las repisas"
              options={shelfOptions}
              register={register("shelf")}
            />
          </div>
          <LinkButton href="/books/add" text="Agregar Libro" />
        </div>
      </div>

      {isLoading ? (
        <Loading />
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book: Book) => {
            const isLoaned = loanedBookIds.has(book.id);
            return (
              <CardBook
                key={book.id}
                book={book}
                href={`/library/${book.id}?from=books`}
                unavailable={isLoaned}
                actions={
                  <>
                    <button
                      onClick={() => router.push(`/books/edit/${book.id}`)}
                      disabled={isLoaned}
                      aria-label={`Editar ${book.title}`}
                      title={
                        isLoaned
                          ? "No se puede editar: el libro está prestado"
                          : undefined
                      }
                      className="rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-500"
                    >
                      <MdModeEditOutline size={20} />
                    </button>
                    <button
                      onClick={() => setPendingDelete(book)}
                      disabled={isLoaned || deletingId === book.id}
                      aria-label={`Eliminar ${book.title}`}
                      title={
                        isLoaned
                          ? "No se puede eliminar: el libro está prestado"
                          : undefined
                      }
                      className="rounded-md p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-500"
                    >
                      <MdDelete size={20} />
                    </button>
                  </>
                }
              />
            );
          })}
        </div>
      ) : (
        <Empty />
      )}

      {!isLoading && (
        <Pagination
          currentPage={booksPage.page}
          totalPages={booksPage.totalPages}
          totalItems={booksPage.total}
          pageSize={booksPage.limit}
          onPageChange={handlePageChange}
        />
      )}

      <ConfirmModal
        open={!!pendingDelete}
        title="Eliminar libro"
        description={`¿Eliminar "${pendingDelete?.title}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        variant="danger"
        isLoading={!!deletingId}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

export default Index;
