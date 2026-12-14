"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { isAllowedImageUrl } from "@/lib/image-url";
import DropArea, { UploadIcon } from "./DropArea";
import { labelClass } from "./form-styles";
import MediaPicker, { type FotoEnUso } from "./MediaPicker";
import { IMAGE_ACCEPT, uploadImageFile } from "./upload-media";

type Props = {
  name: string;
  label: string;
  initial?: string;
  value?: string; // si se pasa, la foto la controla el formulario (con onChange)
  hint?: string;
  aspect?: string; // clase de Tailwind, p. ej. "aspect-[3/4]" para retratos
  className?: string;
  enUso?: FotoEnUso[]; // fotos de la web que se ofrecen primero en «Elegir de Medios»
  destinos?: { id: string; label: string }[]; // otros apartados a los que se puede pasar la foto
  onMover?: (destino: string) => void;
  onBusyChange?: (busy: boolean) => void;
  onChange?: (url: string) => void;
};

const buttonClass =
  "rounded border border-dlc-arena bg-white px-2.5 py-1.5 text-xs font-medium text-dlc-negro hover:border-dlc-cuero hover:bg-dlc-marfil disabled:opacity-50";

// Campo de foto: se arrastra, se elige de la computadora o de Medios. Lo nuevo
// se optimiza y se sube a Medios; la URL viaja con el formulario en un campo oculto.
export default function ImageUploadField({
  name,
  label,
  initial = "",
  value,
  hint = "Se optimiza y se sube sola a Medios.",
  aspect = "aspect-[4/3]",
  className = "",
  enUso,
  destinos = [],
  onMover,
  onBusyChange,
  onChange,
}: Props) {
  const [ownUrl, setOwnUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const url = value ?? ownUrl;

  const change = (next: string) => {
    setError(null);
    setOwnUrl(next);
    onChange?.(next);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file || busy) return;
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    try {
      change(await uploadImageFile(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir.");
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  };

  const showImage = url && isAllowedImageUrl(url);

  return (
    <div className={className}>
      <input type="hidden" name={name} value={url} />
      <span className={labelClass}>{label}</span>
      <DropArea
        accept={IMAGE_ACCEPT}
        disabled={busy}
        onFiles={(files) => handleFile(files[0])}
        className={`mt-1 w-full ${aspect}`}
      >
        {(dragging) => (
          <>
            {showImage && <Image src={url} alt={label} fill unoptimized className="object-cover" />}
            <span
              className={`relative flex flex-col items-center gap-2 px-4 text-xs ${
                showImage
                  ? `rounded-md bg-dlc-negro/70 py-3 text-dlc-marfil transition-opacity group-hover:opacity-100 ${
                      busy || dragging ? "opacity-100" : "opacity-0"
                    }`
                  : "text-neutral-500"
              }`}
            >
              <UploadIcon busy={busy} />
              <span className="font-medium">
                {busy
                  ? "Subiendo…"
                  : showImage
                    ? "Arrastra otra foto o haz clic para cambiarla"
                    : "Arrastra la foto aquí o haz clic para elegirla"}
              </span>
            </span>
          </>
        )}
      </DropArea>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
          className={buttonClass}
        >
          {url ? "Cambiar foto" : "Subir foto"}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <MediaPicker
          current={url}
          enUso={enUso}
          disabled={busy}
          onPick={change}
          className={buttonClass}
        />
        {url && !busy && (
          <button
            type="button"
            onClick={() => change("")}
            className="px-1.5 py-1.5 text-xs text-red-700 hover:underline"
          >
            Quitar foto
          </button>
        )}
      </div>

      {url && onMover && destinos.length > 0 && (
        <select
          value=""
          disabled={busy}
          aria-label={`Pasar la foto de «${label}» a otro apartado`}
          onChange={(e) => {
            e.stopPropagation(); // no es un campo: onMover ya marca lo que cambió
            if (e.target.value) onMover(e.target.value);
          }}
          className={`${buttonClass} mt-1.5 w-full`}
        >
          <option value="">Pasar esta foto a…</option>
          {destinos.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      )}

      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-neutral-500">{hint}</p>
      )}
    </div>
  );
}
