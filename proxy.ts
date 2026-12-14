import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isValidSession } from "@/lib/admin-auth";

// Sitio en privado («Coming soon»): sin sesión, cualquier página muestra
// app/acceso. La misma contraseña abre el sitio y el panel.
// Para publicarlo oficialmente: SITE_PUBLIC=true en el hosting y volver a desplegar.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const open =
    process.env.SITE_PUBLIC === "true" || isValidSession(request.cookies.get(ADMIN_COOKIE)?.value);

  if (open) {
    return pathname === "/acceso"
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  }
  // El panel y su API de subidas ya piden contraseña por su cuenta.
  if (/^\/admin(\/|$)/.test(pathname) || pathname === "/api/upload/r2") return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "El sitio aún no es público." }, { status: 401 });
  }
  const response = NextResponse.rewrite(new URL("/acceso", request.url));
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Todo menos los archivos estáticos (estilos, fotos, logo).
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:ico|png|jpg|jpeg|webp|avif|svg|glb|mp4|webm)$).*)"],
};
