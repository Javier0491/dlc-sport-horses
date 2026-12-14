// Acceso provisional al panel (y al sitio mientras sea privado, ver proxy.ts) con
// contraseña: ADMIN_PASSWORD (equipo) u OWNER_PASSWORD (dueños, opcional). Las dos
// dan los mismos permisos. Sustituir por Supabase Auth cuando haya usuarios de verdad.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "dlc_admin";
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

const passwords = () =>
  [process.env.ADMIN_PASSWORD, process.env.OWNER_PASSWORD].filter((p): p is string => Boolean(p));

// La cookie guarda un HMAC derivado de la contraseña, nunca la contraseña.
// Cambiar una contraseña invalida las sesiones abiertas con ella (y solo esas).
const sessionToken = (password: string) =>
  createHmac("sha256", password).update("dlc-admin-session").digest("hex");

const safeEqual = (a: string, b: string) => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
};

export const isAdminConfigured = () => passwords().length > 0;

// Valor de la cookie para esa contraseña, o null si no es correcta.
export function createSession(candidate: string): string | null {
  const match = passwords().find((password) => safeEqual(candidate, password));
  return match ? sessionToken(match) : null;
}

export const isValidSession = (value: string | undefined) =>
  Boolean(value) && passwords().some((password) => safeEqual(value!, sessionToken(password)));

export async function isAdmin() {
  // Leer la cookie hace la ruta siempre dinámica (si no, Next podría
  // prerenderizar el login en el build).
  return isValidSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

// Las Server Actions son endpoints públicos: cada una debe llamar a esto.
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("No autorizado.");
}
