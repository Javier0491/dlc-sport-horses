"use client";

import Image from "next/image";
import { POR_DEFECTO, type GaleriaItem, type Seccion } from "@/lib/contenido-types";
import { isAllowedImageUrl } from "@/lib/image-url";
import ExpandingGallery from "../ExpandingGallery";

export type Textos = { titulo: string; subtitulo: string; descripcion: string };

// Vista previa en vivo de una sección: cambia mientras se edita, antes de
// guardar. Usa los mismos textos y fotos por defecto que la página pública.
export default function ContentPreview({
  seccion,
  textos,
  imagen,
  galeria,
}: {
  seccion: Seccion;
  textos: Textos;
  imagen: string;
  galeria: GaleriaItem[];
}) {
  const base: Partial<Textos & { imagen_url: string }> = POR_DEFECTO[seccion.id];
  const foto = imagen && isAllowedImageUrl(imagen) ? imagen : base.imagen_url;
  const titulo = textos.titulo || base.titulo;
  const subtitulo = textos.subtitulo || base.subtitulo;
  const descripcion = textos.descripcion || base.descripcion;
  const centrado = seccion.id === "portada";

  return (
    <section aria-label={`Vista previa de ${seccion.label}`}>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-medium text-dlc-negro">Vista previa</h2>
        <span className="text-xs text-neutral-500">Cambia al instante; se publica al guardar.</span>
      </div>

      <div
        // Los enlaces de la vista previa no navegan: se perdería lo que no se ha guardado.
        onClickCapture={(e) => (e.target as Element).closest("a") && e.preventDefault()}
        className="overflow-hidden rounded-md border border-dlc-arena bg-dlc-negro"
      >
        <div
          className={`relative flex aspect-video overflow-hidden p-6 sm:p-10 ${
            centrado ? "items-center justify-center text-center" : "items-end"
          }`}
        >
          {foto && <Image src={foto} alt="" fill unoptimized className="object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-dlc-negro/90 via-dlc-negro/40 to-dlc-negro/30" />
          <div className="relative max-w-xl">
            <p className="font-serif text-3xl font-light text-dlc-marfil sm:text-5xl">{titulo}</p>
            <span className={`mt-4 block h-px w-14 bg-dlc-oro ${centrado ? "mx-auto" : ""}`} />
            {subtitulo && (
              <p
                className={
                  centrado
                    ? "mt-4 text-xs uppercase tracking-[0.25em] text-dlc-marfil/85"
                    : "mt-4 font-serif italic text-dlc-oro"
                }
              >
                {subtitulo}
              </p>
            )}
            {centrado && descripcion && <p className="mt-3 text-sm text-dlc-marfil/70">{descripcion}</p>}
          </div>
        </div>

        {!centrado && descripcion && (
          <p className="max-h-48 overflow-y-auto whitespace-pre-line bg-dlc-marfil p-6 text-sm leading-7 text-dlc-negro/75">
            {descripcion}
          </p>
        )}

        {seccion.galeria && galeria.length > 0 && (
          <div className="p-4">
            <p className="mb-4 text-center font-serif text-xl font-light text-dlc-marfil">Vida en La Chacona</p>
            <ExpandingGallery items={galeria} />
          </div>
        )}
      </div>
    </section>
  );
}
