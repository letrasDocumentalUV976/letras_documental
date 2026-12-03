import { CreateInput, FirestoreId } from "./common";
import type { ShelfId } from "@/constants/shelves";

export type Shelf = ShelfId;

export interface BookLocation {
  column?: number;
  row?: number;
  shelf: Shelf;
}

export interface Book {
  id: FirestoreId;
  title: string;
  author: string;
  publisher: string;
  publicationYear: string;
  pageCount: string;
  type: string;
  description: string;
  image: string;
  quantity?: number;
  location: BookLocation;
  isActive: boolean;
}

export type BookInput = Omit<CreateInput<Book>, "isActive">;
