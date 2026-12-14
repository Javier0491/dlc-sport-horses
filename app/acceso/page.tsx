import type { Metadata } from "next";
import AccessForm from "@/components/AccessForm";
import RotatingLogo from "@/components/RotatingLogo";

export const metadata: Metadata = {
  title: "Coming soon | DLC Sport Horses",
  description: "Muy pronto.",
  robots: { index: false, follow: false },
};

// Portada provisional mientras el sitio es privado (la muestra proxy.ts).
export default function Acceso() {
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center bg-dlc-negro px-6 py-16 text-center">
      <RotatingLogo className="h-28 w-56" />
      <p className="mt-10 text-[11px] uppercase tracking-[0.5em] text-dlc-oro">DLC Sport Horses</p>
      <h1 className="mt-5 font-serif text-5xl font-light tracking-[0.06em] text-dlc-marfil sm:text-7xl">
        Coming soon
      </h1>
      <span className="mt-8 h-px w-24 bg-dlc-oro" />
      <AccessForm />
    </main>
  );
}
