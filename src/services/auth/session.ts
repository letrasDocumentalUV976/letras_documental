import { cookies } from "next/headers";
import type { DecodedIdToken } from "firebase-admin/auth";
import { SESSION_COOKIE_NAME } from "@/constants/session";
import { getAdminAuth } from "@/services/firebase/admin";
import { errorResponse } from "@/services/http/apiResponse";

/**
 * Verifica la cookie de sesión con Firebase Admin. Devuelve null si falta,
 * expiró, fue revocada o el usuario está deshabilitado/eliminado.
 */
export const verifySessionCookie = async (
  value: string | undefined
): Promise<DecodedIdToken | null> => {
  if (!value) return null;
  try {
    return await getAdminAuth().verifySessionCookie(value, true);
  } catch {
    return null;
  }
};

/** Sesión del request actual (para route handlers). */
export const getSession = async (): Promise<DecodedIdToken | null> => {
  const cookieStore = await cookies();
  return verifySessionCookie(cookieStore.get(SESSION_COOKIE_NAME)?.value);
};

export const unauthorizedResponse = () =>
  errorResponse("Debes iniciar sesión para realizar esta acción", 401);
