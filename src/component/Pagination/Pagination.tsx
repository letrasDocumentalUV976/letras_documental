import clsx from "clsx";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

// Siempre muestra la primera, la última y las vecinas de la página actual.
// Ej. (actual 6 de 12): 1 … 5 6 7 … 12
const getPageItems = (current: number, total: number, siblings = 1) => {
  const totalSlots = siblings * 2 + 5;
  if (total <= totalSlots) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const start = Math.max(current - siblings, 2);
  const end = Math.min(current + siblings, total - 1);
  const items: PageItem[] = [1];

  if (start > 2) items.push("ellipsis-start");
  for (let page = start; page <= end; page++) items.push(page);
  if (end < total - 1) items.push("ellipsis-end");
  items.push(total);

  return items;
};

const baseButton =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-md border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-40";
const idleButton =
  "border-gray-300 bg-white text-gray-700 hover:border-primary hover:text-primary disabled:hover:border-gray-300 disabled:hover:text-gray-700";

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  disabled = false,
  onPageChange,
}: PaginationProps) => {
  if (totalPages <= 1) return null;

  const goTo = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
  };

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;
  const showSummary = totalItems !== undefined && pageSize !== undefined;
  const from = showSummary ? (currentPage - 1) * pageSize + 1 : 0;
  const to = showSummary ? Math.min(currentPage * pageSize, totalItems) : 0;

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-col items-center gap-3 px-5 pb-8 pt-2 sm:flex-row sm:justify-between"
    >
      {showSummary && (
        <p className="order-2 text-sm text-gray-500 sm:order-1">
          Mostrando <span className="font-semibold text-gray-700">{from}</span>–
          <span className="font-semibold text-gray-700">{to}</span> de{" "}
          <span className="font-semibold text-gray-700">{totalItems}</span>
        </p>
      )}

      <div
        className={clsx(
          "order-1 flex w-full items-center justify-between gap-2 sm:order-2 sm:w-auto sm:justify-end",
          !showSummary && "sm:mx-auto"
        )}
      >
        <button
          type="button"
          onClick={() => goTo(currentPage - 1)}
          disabled={disabled || isFirst}
          aria-label="Página anterior"
          className={clsx(baseButton, idleButton, "gap-1 px-3")}
        >
          <MdChevronLeft size={20} />
          <span className="sm:hidden">Anterior</span>
        </button>

        {/* Móvil: indicador compacto */}
        <p
          className="text-sm font-medium text-gray-700 sm:hidden"
          aria-live="polite"
        >
          Página {currentPage} de {totalPages}
        </p>

        {/* Tablet / escritorio: números de página */}
        <ul className="hidden items-center gap-1 sm:flex">
          {getPageItems(currentPage, totalPages).map((item) =>
            typeof item === "number" ? (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => goTo(item)}
                  disabled={disabled}
                  aria-label={`Página ${item}`}
                  aria-current={item === currentPage ? "page" : undefined}
                  className={clsx(
                    baseButton,
                    "px-2",
                    item === currentPage
                      ? "border-primary bg-primary text-white"
                      : idleButton
                  )}
                >
                  {item}
                </button>
              </li>
            ) : (
              <li
                key={item}
                aria-hidden="true"
                className="inline-flex h-10 min-w-8 items-center justify-center text-gray-400"
              >
                …
              </li>
            )
          )}
        </ul>

        <button
          type="button"
          onClick={() => goTo(currentPage + 1)}
          disabled={disabled || isLast}
          aria-label="Página siguiente"
          className={clsx(baseButton, idleButton, "gap-1 px-3")}
        >
          <span className="sm:hidden">Siguiente</span>
          <MdChevronRight size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
