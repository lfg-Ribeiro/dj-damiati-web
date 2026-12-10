"use client";

import type { EventCategory } from "@prisma/client";
import { CircleAlert, CircleCheck, ImagePlus, LoaderCircle } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { createPhotoAction } from "@/app/admin/(dashboard)/midia/actions";
import { CheckboxField, SelectField, TextField } from "@/components/admin/fields";
import { ui } from "@/components/admin/styles";
import { uploadToStorage } from "@/components/admin/upload-file";
import { eventCategoryLabels, toOptions } from "@/lib/labels";
import { formatBytes, UPLOAD_KINDS } from "@/lib/uploads";

type FileStatus = { name: string; state: "waiting" | "sending" | "done" | "error"; message?: string };

const photo = UPLOAD_KINDS.photo;

/** "show_cascavel-2026.jpg" → "show cascavel 2026" */
function titleFromFileName(name: string) {
  const title = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 120);
  return title || "Foto";
}

export function PhotoUploader() {
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [statuses, setStatuses] = useState<FileStatus[]>([]);
  const [busy, setBusy] = useState(false);
  const [fileError, setFileError] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (files.length === 0) {
      setFileError("Escolha ao menos uma foto.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const baseTitle = String(form.get("title") ?? "").trim();
    const category = String(form.get("category")) as EventCategory;
    const eventDate = String(form.get("eventDate") ?? "");
    const featured = form.get("featured") === "on";

    setBusy(true);
    const results: FileStatus[] = files.map((file) => ({ name: file.name, state: "waiting" }));
    setStatuses([...results]);

    for (const [index, file] of files.entries()) {
      results[index] = { name: file.name, state: "sending" };
      setStatuses([...results]);
      try {
        const path = await uploadToStorage("photo", file);
        const title = baseTitle
          ? files.length > 1
            ? `${baseTitle} ${index + 1}`
            : baseTitle
          : titleFromFileName(file.name);
        const result = await createPhotoAction({ path, title, category, eventDate, featured });
        results[index] = result.ok
          ? { name: file.name, state: "done" }
          : { name: file.name, state: "error", message: result.message ?? "Não foi possível salvar." };
      } catch (error) {
        results[index] = {
          name: file.name,
          state: "error",
          message: error instanceof Error ? error.message : "Falha no envio.",
        };
      }
      setStatuses([...results]);
    }

    setBusy(false);
    if (results.every((result) => result.state === "done")) {
      formRef.current?.reset();
      setFiles([]);
    } else {
      // Mantém selecionadas só as que falharam, para tentar de novo.
      setFiles(files.filter((_, index) => results[index].state !== "done"));
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={`${ui.card} space-y-5 p-5 sm:p-6`}>
      <div>
        <h2 className="font-semibold">Enviar fotos</h2>
        <p className="mt-1 text-sm text-zinc-500">
          JPG, PNG ou WebP, até {formatBytes(photo.maxBytes)} cada. Os dados abaixo valem para todas as fotos
          escolhidas.
        </p>
      </div>

      <div>
        <label htmlFor="photo-files" className={ui.label}>
          Fotos
        </label>
        <input
          id="photo-files"
          type="file"
          multiple
          accept={photo.accept}
          disabled={busy}
          aria-invalid={fileError ? true : undefined}
          aria-describedby={fileError ? "photo-files-error" : undefined}
          onChange={(event) => {
            setFiles(Array.from(event.target.files ?? []));
            setStatuses([]);
            setFileError(undefined);
          }}
          className={`block w-full cursor-pointer rounded-lg border border-dashed bg-[#09090B] p-3 text-sm text-zinc-400 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-100 hover:file:bg-white/15 ${fileError ? "border-red-400" : "border-white/15"}`}
        />
        {fileError ? (
          <p id="photo-files-error" className={ui.error}>
            {fileError}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="title"
          id="photo-title"
          label="Título"
          maxLength={110}
          hint="Opcional. Sem título, usamos o nome do arquivo. Com várias fotos, numeramos."
        />
        <SelectField
          name="category"
          id="photo-category"
          label="Categoria"
          defaultValue="UNIVERSITARIO"
          options={toOptions(eventCategoryLabels)}
        />
        <TextField name="eventDate" id="photo-date" label="Data do evento" type="date" hint="Opcional." />
        <CheckboxField name="featured" id="photo-featured" label="Destacar no site" className="sm:pt-8" />
      </div>

      {statuses.length > 0 ? (
        <ul className="space-y-1.5 rounded-lg bg-[#09090B] p-3 text-sm" aria-live="polite">
          {statuses.map((status, index) => (
            <li key={`${status.name}-${index}`} className="flex items-start gap-2">
              {status.state === "done" ? (
                <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-400" />
              ) : status.state === "error" ? (
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-red-400" />
              ) : (
                <LoaderCircle
                  aria-hidden
                  className={`mt-0.5 size-4 shrink-0 text-zinc-500 ${status.state === "sending" ? "animate-spin" : ""}`}
                />
              )}
              <span className="min-w-0">
                <span className="break-all text-zinc-300">{status.name}</span>
                <span className="text-zinc-500">
                  {status.state === "done"
                    ? " · enviada"
                    : status.state === "sending"
                      ? " · enviando…"
                      : status.state === "waiting"
                        ? " · na fila"
                        : ""}
                </span>
                {status.message ? <span className="block text-red-300">{status.message}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex justify-end">
        <button type="submit" disabled={busy} className={ui.buttonPrimary}>
          {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <ImagePlus aria-hidden className="size-4" />}
          {busy
            ? "Enviando…"
            : files.length > 1
              ? `Enviar ${files.length} fotos`
              : "Enviar foto"}
        </button>
      </div>
    </form>
  );
}
