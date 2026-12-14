"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { updateConfiguracion } from "@/app/(admin)/admin/actions";
import { CAMPOS, type Configuracion, type GaleriaItem, type Seccion } from "@/lib/contenido-types";
import ContentPreview, { type Textos } from "./ContentPreview";
import type { Lugar } from "./ContentTabs";
import { hintClass, inputClass, labelClass } from "./form-styles";
import { useUploadCount } from "./DropArea";
import ExpandingGalleryEditor from "./ExpandingGalleryEditor";
import ImageUploadField from "./ImageUploadField";
import type { FotoEnUso } from "./MediaPicker";
import VideoField from "./VideoField";

type Status = { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

// Formulario de una sección de configuracion_sitio (Título, Subtítulo, Descripción, Imagen).
export default function ContentForm({
  seccion,
  values,
  imagen,
  onImagen,
  galeria,
  onGaleria,
  lugares,
  enUso,
  onPasar,
  sinGuardar,
  onSinGuardar,
}: {
  seccion: Seccion;
  values: Configuracion | null;
  imagen: string;
  onImagen: (url: string) => void;
  galeria: GaleriaItem[];
  onGaleria: (cambio: (list: GaleriaItem[]) => GaleriaItem[]) => void;
  lugares: Lugar[]; // todos los sitios con foto, para pasarlas de uno a otro
  enUso: FotoEnUso[];
  onPasar: (desdeId: string, hastaId: string) => void;
  sinGuardar: boolean;
  onSinGuardar: (dirty: boolean) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [uploading, trackUpload] = useUploadCount();
  const [textos, setTextos] = useState<Textos>({
    titulo: values?.titulo ?? "",
    subtitulo: values?.subtitulo ?? "",
    descripcion: values?.descripcion ?? "",
  });

  // El aviso de "guardado" desaparece en cuanto se vuelve a editar.
  const touch = () => {
    setStatus({ kind: "idle" });
    onSinGuardar(true);
  };

  // Sin `action` en el <form>: así React no vacía los campos tras guardar.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      // Se da por guardado lo que se envía; si se edita mientras tanto, vuelve a quedar pendiente.
      onSinGuardar(false);
      const result = await updateConfiguracion(seccion.id, formData).catch(() => null);
      if (!result?.ok) onSinGuardar(true);
      setStatus(
        result?.ok
          ? { kind: "saved" }
          : { kind: "error", message: result?.error ?? "No se pudo guardar." },
      );
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      onChange={touch}
      className="space-y-6"
    >
      <ContentPreview seccion={seccion} textos={textos} imagen={imagen} galeria={galeria} />

      {CAMPOS.map((field) =>
        field.kind === "image" ? (
          <ImageUploadField
            key={field.name}
            name={field.name}
            label="Foto principal"
            value={imagen}
            enUso={enUso}
            destinos={lugares.filter((l) => l.id !== seccion.id)}
            onMover={(hasta) => onPasar(seccion.id, hasta)}
            hint={seccion.hints[field.name]}
            className="max-w-sm"
            onBusyChange={trackUpload}
            onChange={onImagen}
          />
        ) : (
          <label key={field.name} className="block">
            <span className={labelClass}>{field.label}</span>
            {field.kind === "textarea" ? (
              <textarea
                name={field.name}
                value={textos.descripcion}
                onChange={(e) => setTextos((t) => ({ ...t, descripcion: e.target.value }))}
                maxLength={field.maxLength}
                rows={6}
                className={inputClass}
              />
            ) : (
              <input
                name={field.name}
                value={textos[field.name as keyof Textos]}
                onChange={(e) => setTextos((t) => ({ ...t, [field.name]: e.target.value }))}
                maxLength={field.maxLength}
                className={inputClass}
              />
            )}
            <span className={`block ${hintClass}`}>{seccion.hints[field.name]}</span>
          </label>
        ),
      )}

      {seccion.video && (
        <VideoField
          name="video_url"
          label="Video"
          initial={values?.datos?.video_url ?? ""}
          hint={seccion.video}
          onBusyChange={trackUpload}
          onChange={touch}
        />
      )}

      {seccion.galeria && (
        <ExpandingGalleryEditor
          items={galeria}
          hint={seccion.galeria}
          lugares={lugares}
          enUso={enUso}
          onPasar={onPasar}
          onBusyChange={trackUpload}
          onChange={onGaleria}
        />
      )}

      <div className="flex flex-wrap items-center justify-end gap-4 border-t border-dlc-arena pt-6">
        {sinGuardar && !pending && (
          <p className="mr-auto text-sm text-neutral-600">Hay cambios sin guardar.</p>
        )}
        {status.kind === "saved" && !sinGuardar && !pending && (
          <p role="status" className="mr-auto text-sm text-emerald-700">
            Guardado. Ya se ve en{" "}
            <Link href={seccion.page.href} target="_blank" className="underline">
              {seccion.page.name}
            </Link>
            .
          </p>
        )}
        <button
          type="submit"
          disabled={pending || uploading}
          className="rounded-md bg-dlc-negro px-6 py-2.5 text-sm font-medium text-dlc-marfil transition-colors hover:bg-dlc-cuero disabled:opacity-60"
        >
          {pending ? "Guardando…" : uploading ? "Subiendo archivos…" : `Guardar ${seccion.label}`}
        </button>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {status.message}
        </p>
      )}
    </form>
  );
}
