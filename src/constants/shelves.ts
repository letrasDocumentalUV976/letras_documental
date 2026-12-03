export const SHELVES = [
  { id: "1", label: "Repisa 1", rows: 3, columns: 3 },
  { id: "2", label: "Repisa 2", rows: 6, columns: 6 },
  { id: "3", label: "Repisa 3", rows: 1, columns: 1 },
] as const;

export type ShelfId = (typeof SHELVES)[number]["id"];

export const SHELF_IDS = SHELVES.map((shelf) => shelf.id) as ShelfId[];

export const getShelf = (id: string | undefined) =>
  SHELVES.find((shelf) => shelf.id === id) ?? SHELVES[0];

export const SHELF_OPTIONS = SHELVES.map((shelf) => ({
  value: shelf.id,
  label: shelf.label,
}));
