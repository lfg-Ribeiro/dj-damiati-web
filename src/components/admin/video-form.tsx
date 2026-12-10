"use client";

import type { MediaItem } from "@prisma/client";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { CheckboxField, SelectField, TextField } from "@/components/admin/fields";
import { FormMessage } from "@/components/admin/form-message";
import { ui } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { useFormAction } from "@/components/admin/use-form-action";
import { fieldError, type FormAction } from "@/lib/action-state";
import { toISODate } from "@/lib/dates";
import { eventCategoryLabels, toOptions } from "@/lib/labels";

export function VideoForm({ action, video }: { action: FormAction; video?: MediaItem }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, pending, onSubmit } = useFormAction(action);
  const err = (name: string) => fieldError(state, name);

  // Depois de adicionar, limpa o formulário para o próximo vídeo.
  useEffect(() => {
    if (state.ok && !video) formRef.current?.reset();
  }, [state, video]);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={`${ui.card} space-y-5 p-5 sm:p-6`}>
      {video ? null : (
        <div>
          <h2 className="font-semibold">Adicionar vídeo</h2>
          <p className="mt-1 text-sm text-zinc-500">Cole o link do YouTube ou do Vimeo. A capa do YouTube é buscada sozinha.</p>
        </div>
      )}
      <FormMessage state={state} />

      <TextField
        name="url"
        id="video-url"
        label="Link do vídeo"
        type="url"
        inputMode="url"
        placeholder="https://www.youtube.com/watch?v=…"
        defaultValue={video?.url}
        error={err("url")}
        required
      />
      <TextField name="title" id="video-title" label="Título" defaultValue={video?.title} error={err("title")} required maxLength={120} />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="category"
          id="video-category"
          label="Categoria"
          defaultValue={video?.category ?? "UNIVERSITARIO"}
          error={err("category")}
          options={toOptions(eventCategoryLabels)}
        />
        <TextField
          name="eventDate"
          id="video-date"
          label="Data do evento"
          type="date"
          defaultValue={video?.eventDate ? toISODate(video.eventDate) : undefined}
          error={err("eventDate")}
          hint="Opcional."
        />
      </div>

      <CheckboxField name="featured" id="video-featured" label="Destacar no site" defaultChecked={video?.featured} />

      <div className="flex flex-wrap justify-end gap-3">
        {video ? (
          <Link href="/admin/midia?aba=videos" className={ui.buttonSecondary}>
            Cancelar
          </Link>
        ) : null}
        <SubmitButton pending={pending}>{video ? "Salvar alterações" : "Adicionar vídeo"}</SubmitButton>
      </div>
    </form>
  );
}
