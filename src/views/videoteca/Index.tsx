"use client";

import CardMovie from "@/component/CardMovie";
import TextField from "@/component/TextField/TextField";
import { Movie } from "@/types";
import React from "react";
import Loading from "@/component/Loader/Loader";
import Empty from "@/component/Empty/Empty";
import Pagination from "@/component/Pagination/Pagination";
import { usePaginatedMovies } from "@/hooks/usePaginatedMovies";

const Index = () => {
  const { moviesPage, isLoading, register, search, goToPage } =
    usePaginatedMovies();
  const movies = moviesPage.items;

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Videoteca</h2>
        <div className="w-full sm:w-[220px] lg:w-[320px]">
          <TextField
            label="Búsqueda"
            placeholder="Buscar por título..."
            value={search}
            type="text"
            isLabel={false}
            {...register("search")}
          />
        </div>
      </div>

      {isLoading ? (
        <Loading />
      ) : movies.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {movies.map((movie: Movie) => (
            <CardMovie
              key={movie.id}
              movie={movie}
              href={`/videos/${movie.id}`}
            />
          ))}
        </div>
      ) : (
        <Empty />
      )}

      {!isLoading && (
        <Pagination
          currentPage={moviesPage.page}
          totalPages={moviesPage.totalPages}
          totalItems={moviesPage.total}
          pageSize={moviesPage.limit}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
};

export default Index;
