import { getLoans } from "@/services/firebase/loans.service";
import { errorResponse, successResponse } from "@/services/http/apiResponse";

/**
 * Endpoint público: solo expone los IDs de los libros prestados, para marcar
 * "No disponible" en la Biblioteca sin revelar datos de los préstamos.
 */
export async function GET() {
  try {
    const loans = await getLoans();
    const bookIds = Array.from(
      new Set(
        loans
          .filter((loan) => loan.status === "Loaned")
          .map((loan) => loan.book.id)
      )
    );
    return successResponse(bookIds, "Loaned books retrieved successfully");
  } catch {
    return errorResponse("Failed to retrieve loaned books", 500);
  }
}
