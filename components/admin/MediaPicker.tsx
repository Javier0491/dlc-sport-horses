"use client";

import { useRef, useState } from "react";
import { listarFotos } from "@/app/(admin)/admin/actions";
import type { MediaItem } from "@/lib/storage";

export type FotoEnUso = { url: string; label: string };

const PAGE = 24;

// Botón «Elegir de Medios»: abre la biblioteca y devuelve la foto elegida, sin
// tener que buscarla otra vez en la computadora.
export default function MediaPicker({
  current,
  enUso = [],
  disabled = false,
  className = "",
  onPick,
}: {
  current: string;
  enUso?: FotoEnUso[]; // fotos que ya están puestas en la web: salen primero
  disabled?: boolean;
  className?: string;
  onPick: (url: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  // Se vuelve a leer cada vez que se abre: incluye lo que se acaba de subir.
  const load = async () => {
    setError(null);
    const result = await listarFotos().catch(() => null);
    if (result?.ok) setItems(result.data);
    else setError(result?.error ?? "No se pudo cargar la biblioteca. Revisa tu conexión.");
  };

  const show = () => {
    setOpen(true);
    setQuery("");
    setLimit(PAGE);
    dialog.current?.showModal();
    load();
  };

  const pick = (url: string) => {
    dialog.current?.close();
    onPick(url);
  };

  const q = query.trim().toLowerCase();
  const library = (items ?? []).filter((item) => item.path.toLowerCase().includes(q));
  const used = enUso.filter(
    (foto, i) =>
      foto.url &&
      enUso.findIndex((x) => x.url === foto.url) === i &&
      foto.label.toLowerCase().includes(q),
  );

  return (
    <>
      <button type="button" onClick={show} disabled={disabled} className={className}>
        Elegir de Medios
      </button>
      <dialog
        ref={dialog}
        aria-label="Elegir una foto de Medios"
        onClose={() => setOpen(false)}
        // Clic fuera del cuadro = cerrar.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        // El buscador no forma parte del formulario que contiene este botón.
        onChange={(e) => e.stopPropagation()}
        className="m-auto h-[85vh] w-[min(64rem,94vw)] rounded-lg bg-white p-0 text-left text-neutral-900 backdrop:bg-black/60"
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-dlc-arena p-4">
              <h2 className="hidden font-serif text-lg sm:block">Elige una foto</h2>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(PAGE);
                }}
                onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                placeholder="Buscar por nombre…"
                aria-label="Buscar foto por nombre"
                className="min-w-0 flex-1 rounded-md border border-dlc-arena px-3 py-2 text-sm outline-none focus:border-dlc-cuero"
              />
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="rounded-md border border-dlc-arena px-3 py-2 text-sm hover:bg-dlc-marfil"
              >
                Cerrar
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              {used.length > 0 && (
                <Grid title="Ya puestas en la web" photos={used} current={current} onPick={pick} />
              )}
              {error ? (
                <p role="alert" className="text-sm text-red-700">
                  {error}{" "}
                  <button type="button" onClick={load} className="underline">
                    Reintentar
                  </button>
                </p>
              ) : !items ? (
                <p role="status" className="text-sm text-neutral-500">
                  Cargando biblioteca…
                </p>
              ) : library.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  {q ? "Ninguna foto de Medios coincide." : "Aún no hay fotos en Medios."}
                </p>
              ) : (
                <>
                  <Grid
                    title={`Biblioteca de Medios (${library.length})`}
                    photos={library
                      .slice(0, limit)
                      .map((item) => ({ url: item.url, label: item.path.replace(/^fotos\//, "").replace(/^\d+-/, "") }))}
                    current={current}
                    onPick={pick}
                  />
                  {library.length > limit && (
                    <button
                      type="button"
                      onClick={() => setLimit((n) => n + PAGE)}
                      className="w-full rounded-md border border-dlc-arena py-2 text-sm hover:bg-dlc-marfil"
                    >
                      Ver más fotos
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function Grid({
  title,
  photos,
  current,
  onPick,
}: {
  title: string;
  photos: FotoEnUso[];
  current: string;
  onPick: (url: string) => void;
}) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-medium text-neutral-600">{title}</h3>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map(({ url, label }) => (
          <li key={url}>
            <button
              type="button"
              onClick={() => onPick(url)}
              aria-label={`Usar ${label}`}
              className={`block w-full overflow-hidden rounded-md border-2 text-left hover:border-dlc-cuero ${
                url === current ? "border-dlc-oro" : "border-dlc-arena"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" loading="lazy" className="aspect-[4/3] w-full bg-neutral-100 object-cover" />
              <span className="block truncate px-2 py-1 text-xs text-neutral-600">
                {url === current ? "✓ Actual · " : ""}
                {label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
