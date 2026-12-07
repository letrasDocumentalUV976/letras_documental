"use client";

import CardBook from "@/component/CardBook";
import { SHELF_OPTIONS } from "@/constants/shelves";
import TextField from "@/component/TextField/TextField";
import SelectField from "@/component/SelectField/SelectField";
import { Book } from "@/types";
import { fetchLoanedBookIdsRequest } from "@/store/api/booksApi";
import React, { useEffect, useMemo, useState } from "react";
import Loading from "@/component/Loader/Loader";
import Empty from "@/component/Empty/Empty";
import Pagination from "@/component/Pagination/Pagination";
import { usePaginatedBooks } from "@/hooks/usePaginatedBooks";

const Index = () => {
  const { booksPage, isLoading, register, search, goToPage } =
    usePaginatedBooks();
  const [loanedIds, setLoanedIds] = useState<string[]>([]);
  const books = booksPage.items;

  useEffect(() => {
    fetchLoanedBookIdsRequest()
      .then(setLoanedIds)
      .catch(() => setLoanedIds([]));
  }, []);

  const shelfOptions = SHELF_OPTIONS;

  const loanedBookIds = useMemo(() => new Set(loanedIds), [loanedIds]);

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Biblioteca</h2>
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
        </div>
      </div>

      {isLoading ? (
        <Loading />
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book: Book) => (
            <CardBook
              key={book.id}
              book={book}
              href={`/library/${book.id}`}
              unavailable={loanedBookIds.has(book.id)}
            />
          ))}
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
          onPageChange={goToPage}
        />
      )}
    </div>
  );
};

export default Index;
