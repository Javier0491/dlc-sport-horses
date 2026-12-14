"use client";

import Link from "next/link";
import { useState } from "react";
import { POR_DEFECTO, type Configuracion, type GaleriaItem, type Seccion } from "@/lib/contenido-types";
import ContentForm from "./ContentForm";
import type { FotoEnUso } from "./MediaPicker";

// Un lugar de la web que lleva foto: la principal de una sección o, si tiene
// franjaId, una franja de la galería de Nuestro Legado.
export type Lugar = { id: string; seccion: Seccion["id"]; franjaId?: string; label: string; url: string };

// Una pestaña por sección. Los tres formularios quedan montados (solo se ocultan),
// así no se pierde lo escrito al cambiar de pestaña sin guardar. Las fotos viven
// aquí (y no en cada formulario) para poder pasarlas de un apartado a otro.
export default function ContentTabs({
  secciones,
  values,
}: {
  secciones: Seccion[];
  values: Record<string, Configuracion | null>;
}) {
  const [active, setActive] = useState(secciones[0].id);
  const [imagenes, setImagenes] = useState<Record<string, string>>(() =>
    Object.fromEntries(secciones.map((s) => [s.id, values[s.id]?.imagen_url ?? ""])),
  );
  // Sin guardar todavía: se parte de la galería que ya se ve en la web.
  const [galeria, setGaleria] = useState<GaleriaItem[]>(
    () => values.legado?.datos?.galeria ?? POR_DEFECTO.legado.galeria,
  );
  const [sinGuardar, setSinGuardar] = useState<Record<string, boolean>>({});
  const [aviso, setAviso] = useState<string | null>(null);

  const marcar = (id: string, dirty: boolean) => {
    setSinGuardar((s) => (Boolean(s[id]) === dirty ? s : { ...s, [id]: dirty }));
    if (!dirty) setAviso(null);
  };

  const lugares: Lugar[] = secciones
    .filter((s) => values[s.id])
    .flatMap((s) => [
      { id: s.id, seccion: s.id, label: `${s.label} · foto principal`, url: imagenes[s.id] },
      ...(s.galeria
        ? galeria.map((item, i) => ({
            id: `${s.id}#${item.id}`,
            seccion: s.id,
            franjaId: item.id,
            label: `Galería ${String(i + 1).padStart(2, "0")} · ${item.title || "Nueva franja"}`,
            url: item.image_url,
          }))
        : []),
    ]);

  const poner = (lugar: Lugar, url: string) => {
    if (lugar.franjaId) {
      setGaleria((list) =>
        list.map((item) => (item.id === lugar.franjaId ? { ...item, image_url: url } : item)),
      );
    } else {
      setImagenes((all) => ({ ...all, [lugar.seccion]: url }));
    }
    marcar(lugar.seccion, true);
  };

  // Dentro de la misma sección las dos fotos se intercambian. Hacia otra sección
  // (que se guarda aparte) o hacia un hueco vacío se copia, para no dejar nada sin foto.
  const pasar = (desdeId: string, hastaId: string) => {
    const desde = lugares.find((l) => l.id === desdeId);
    const hasta = lugares.find((l) => l.id === hastaId);
    if (!desde?.url || !hasta) return;
    const intercambiar = desde.seccion === hasta.seccion && Boolean(hasta.url);
    poner(hasta, desde.url);
    if (intercambiar) poner(desde, hasta.url);
    const pestaña = secciones.find((s) => s.id === hasta.seccion)?.label;
    setAviso(
      intercambiar
        ? `Fotos intercambiadas: «${desde.label}» ↔ «${hasta.label}». Falta guardar.`
        : `Foto puesta en «${hasta.label}». Falta guardar${
            desde.seccion === hasta.seccion ? "" : ` en la pestaña «${pestaña}»`
          }.`,
    );
  };

  // Para el selector: lo que está puesto ahora y las fotos originales del rancho.
  const enUso: FotoEnUso[] = [
    ...lugares,
    ...POR_DEFECTO.legado.galeria.map((item) => ({ url: item.image_url, label: `${item.title} (original)` })),
  ];

  return (
    <div>
      <div role="tablist" aria-label="Secciones del sitio" className="flex gap-1 border-b border-dlc-arena">
        {secciones.map((s) => {
          const selected = s.id === active;
          return (
            <button
              key={s.id}
              id={`tab-${s.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${s.id}`}
              onClick={() => setActive(s.id)}
              className={`-mb-px border-b-2 px-4 py-2.5 text-sm transition-colors ${
                selected
                  ? "border-dlc-cuero font-medium text-dlc-negro"
                  : "border-transparent text-neutral-500 hover:text-dlc-negro"
              }`}
            >
              {s.label}
              {sinGuardar[s.id] && (
                <span title="Cambios sin guardar" className="ml-1.5 text-dlc-oro">
                  ●<span className="sr-only"> cambios sin guardar</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {secciones.map((s) => (
        <section
          key={s.id}
          id={`panel-${s.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${s.id}`}
          hidden={s.id !== active}
          className="rounded-b-lg border border-t-0 border-dlc-arena bg-dlc-marfil/40 p-6"
        >
          <p className="mb-6 text-sm text-neutral-500">
            Se muestra en{" "}
            <Link href={s.page.href} target="_blank" className="font-medium text-dlc-cuero underline">
              {s.page.name}
            </Link>
            .
          </p>
          {values[s.id] ? (
            <ContentForm
              seccion={s}
              values={values[s.id]}
              imagen={imagenes[s.id]}
              onImagen={(url) => {
                setImagenes((all) => ({ ...all, [s.id]: url }));
                marcar(s.id, true);
              }}
              galeria={galeria}
              onGaleria={(cambio) => {
                setGaleria(cambio);
                marcar(s.id, true);
              }}
              lugares={lugares}
              enUso={enUso}
              onPasar={pasar}
              sinGuardar={Boolean(sinGuardar[s.id])}
              onSinGuardar={(dirty) => marcar(s.id, dirty)}
            />
          ) : (
            <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              No existe la fila &quot;{s.id}&quot; en la tabla configuracion_sitio.
            </p>
          )}
        </section>
      ))}

      {aviso && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-md bg-dlc-negro px-4 py-3 text-sm text-dlc-marfil shadow-lg"
        >
          {aviso}
          <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar aviso">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
