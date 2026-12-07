import { useEffect, useState } from "react";

interface Fetched<T> {
  id: string;
  item: T | null;
}

/**
 * Devuelve un registro por id: usa el que ya está en caché y, si no existe,
 * lo pide al servidor (solo ese registro, no la colección completa).
 * `request` debe ser una función estable (definida fuera del componente).
 */
export const useItemById = <T>(
  id: string | undefined,
  cached: T | undefined,
  request: (id: string, signal?: AbortSignal) => Promise<T>
) => {
  const [fetched, setFetched] = useState<Fetched<T> | null>(null);
  const needsFetch = Boolean(id) && !cached;

  useEffect(() => {
    if (!id || !needsFetch) return;
    const controller = new AbortController();
    request(id, controller.signal)
      .then((item) => setFetched({ id, item }))
      .catch(() => {
        if (!controller.signal.aborted) setFetched({ id, item: null });
      });
    return () => controller.abort();
  }, [id, needsFetch, request]);

  if (!id) return { item: null, isLoading: false };
  if (cached) return { item: cached, isLoading: false };
  if (fetched?.id === id) return { item: fetched.item, isLoading: false };
  return { item: null, isLoading: true };
};
