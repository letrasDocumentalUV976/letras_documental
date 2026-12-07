import { getSession, unauthorizedResponse } from "@/services/auth/session";
import { createBook, getBooks } from "@/services/firebase/books.service";
import { errorResponse, successResponse } from "@/services/http/apiResponse";
import { Book, BookInput } from "@/types";
import {
  matchesSearch,
  paginate,
  parsePaginationParams,
} from "@/utils/pagination";

// Sin `page` se devuelve la colección completa (la usan otras vistas).
// Con `page` se devuelve solo esa página, ya filtrada en el servidor.
export async function GET(request: Request) {
  try {
    const books = await getBooks();
    const { searchParams } = new URL(request.url);

    if (searchParams.has("page")) {
      const { page, limit, search } = parsePaginationParams(searchParams);
      const shelf = searchParams.get("shelf") ?? "";
      const filtered = books.filter(
        (book: Book) =>
          matchesSearch(book.title, search) &&
          (!shelf || book.location?.shelf === shelf)
      );
      return successResponse(
        paginate(filtered, page, limit),
        "Books retrieved successfully"
      );
    }

    return successResponse(books, "Books retrieved successfully");
  } catch {
    return errorResponse("Failed to retrieve books", 500);
  }
}

export async function POST(request: Request) {
  if (!(await getSession())) return unauthorizedResponse();

  try {
    const payload = (await request.json()) as BookInput;
    const book = await createBook(payload);
    return successResponse(book, "Book created successfully", 201);
  } catch {
    return errorResponse("Failed to create book", 500);
  }
}
