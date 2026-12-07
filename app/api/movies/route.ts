import { getSession, unauthorizedResponse } from "@/services/auth/session";
import { createMovie, getMovies } from "@/services/firebase/movies.service";
import { errorResponse, successResponse } from "@/services/http/apiResponse";
import { Movie, MovieInput } from "@/types";
import {
  matchesSearch,
  paginate,
  parsePaginationParams,
} from "@/utils/pagination";

// Sin `page` se devuelve la colección completa (la usan otras vistas).
// Con `page` se devuelve solo esa página, ya filtrada en el servidor.
export async function GET(request: Request) {
  try {
    const movies = await getMovies();
    const { searchParams } = new URL(request.url);

    if (searchParams.has("page")) {
      const { page, limit, search } = parsePaginationParams(searchParams);
      const filtered = movies.filter((movie: Movie) =>
        matchesSearch(movie.title, search)
      );
      return successResponse(
        paginate(filtered, page, limit),
        "Movies retrieved successfully"
      );
    }

    return successResponse(movies, "Movies retrieved successfully");
  } catch {
    return errorResponse("Failed to retrieve movies", 500);
  }
}

export async function POST(request: Request) {
  if (!(await getSession())) return unauthorizedResponse();

  try {
    const payload = (await request.json()) as MovieInput;
    const movie = await createMovie(payload);
    return successResponse(movie, "Movie created successfully", 201);
  } catch {
    return errorResponse("Failed to create movie", 500);
  }
}
