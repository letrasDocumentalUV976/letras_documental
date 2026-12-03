"use client";

import Loading from "@/component/Loader/Loader";
import {
  fetchMovies,
  selectMovies,
  selectMoviesStatus,
  useV1Dispatch,
  useV1Selector,
} from "@/store";
import { Movie } from "@/types";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { IoArrowBack } from "react-icons/io5";

const typeLabels: Record<Movie["type"], string> = {
  original: "Original",
  copy: "Copia",
  bluray: "Blu-ray",
};

interface IndexProps {
  backHref?: string;
  backLabel?: string;
}

const Index = ({
  backHref = "/videos",
  backLabel = "Volver a Videoteca",
}: IndexProps) => {
  const dispatch = useV1Dispatch();
  const movies = useV1Selector(selectMovies);
  const moviesStatus = useV1Selector(selectMoviesStatus);
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  useEffect(() => {
    if (moviesStatus === "idle") dispatch(fetchMovies());
  }, [moviesStatus, dispatch]);

  if (moviesStatus === "idle" || moviesStatus === "loading") {
    return <Loading />;
  }

  const movie = movies.find((item) => item.id === id);

  const details: { label: string; value?: string }[] = movie
    ? [
        { label: "Año", value: movie.publicationYear },
        { label: "Duración", value: movie.duration },
        { label: "Género", value: movie.genre },
        { label: "País", value: movie.country },
        { label: "Idioma", value: movie.language },
        {
          label: "Subtítulos",
          value:
            movie.subtitles === "yes"
              ? "Sí"
              : movie.subtitles === "no"
                ? "No"
                : undefined,
        },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-7xl p-5">
      <Link
        href={backHref}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-primary"
      >
        <IoArrowBack size={16} />
        {backLabel}
      </Link>

      {!movie ? (
        <div className="mt-10 text-center">
          <p className="text-lg font-semibold text-gray-800">
            Película no encontrada
          </p>
          <p className="text-sm text-gray-500">
            Es posible que haya sido eliminada o el enlace sea incorrecto.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="relative mx-auto h-[320px] w-[220px] shrink-0 overflow-hidden rounded-xl bg-primary/10 shadow-md lg:mx-0">
            {movie.image ? (
              <Image
                src={movie.image}
                alt={movie.title}
                fill
                sizes="220px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-primary/40">
                Sin imagen
              </div>
            )}
          </div>

          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-800">{movie.title}</h1>
            <p className="mt-1 text-gray-500">{movie.director}</p>

            {movie.type && (
              <span className="mt-3 inline-block w-fit rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                {typeLabels[movie.type] ?? movie.type}
              </span>
            )}

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {details
                .filter((detail) => detail.value)
                .map((detail) => (
                  <div key={detail.label}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      {detail.label}
                    </p>
                    <p className="text-gray-800">{detail.value}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
