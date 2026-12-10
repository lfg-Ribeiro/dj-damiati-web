"use client";

import { ExternalLink, FileText, LoaderCircle, Upload } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { saveDocumentAction } from "@/app/admin/(dashboard)/documentos/actions";
import { FormMessage } from "@/components/admin/form-message";
import { ui } from "@/components/admin/styles";
import { uploadToStorage } from "@/components/admin/upload-file";
import type { ActionState } from "@/lib/action-state";
import { formatBytes, UPLOAD_KINDS } from "@/lib/uploads";

type DocumentUploaderProps = {
  kind: "pressKit" | "techRider";
  title: string;
  description: string;
  currentUrl: string | null;
  /** Data já formatada no servidor, no fuso do site. */
  updatedAt: string | null;
};

export function DocumentUploader({ kind, title, description, currentUrl, updatedAt }: DocumentUploaderProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<ActionState>({});
  const config = UPLOAD_KINDS[kind];
  const inputId = `${kind}-file`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setState({ message: "Escolha um arquivo PDF." });
      return;
    }
    setBusy(true);
    setState({});
    try {
      const path = await uploadToStorage(kind, file);
      const result = await saveDocumentAction({ kind, path });
      setState(result);
      if (result.ok) {
        formRef.current?.reset();
        setFile(null);
      }
    } catch (error) {
      setState({ message: error instanceof Error ? error.message : "Falha no envio." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby={`${kind}-title`} className={`${ui.card} flex flex-col p-5 sm:p-6`}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F97316]/10 text-[#F97316]">
          <FileText aria-hidden className="size-5" />
        </span>
        <div>
          <h2 id={`${kind}-title`} className="font-semibold">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-zinc-500">{description}</p>
        </div>
      </div>

      <div className="mt-5 rounded-lg bg-[#09090B] p-4 text-sm ring-1 ring-white/10">
        {currentUrl ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-zinc-400">
              Publicado{updatedAt ? <> em <span className="text-zinc-200">{updatedAt}</span></> : null}
            </p>
            <a href={currentUrl} target="_blank" rel="noopener noreferrer" className={ui.buttonSecondary}>
              <ExternalLink aria-hidden className="size-4" />
              Ver PDF atual
            </a>
          </div>
        ) : (
          <p className="text-zinc-500">Nenhum arquivo publicado ainda.</p>
        )}
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor={inputId} className={ui.label}>
            {currentUrl ? "Substituir por um novo PDF" : "Enviar PDF"}
          </label>
          <input
            id={inputId}
            type="file"
            accept={config.accept}
            disabled={busy}
            aria-describedby={`${inputId}-hint`}
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setState({});
            }}
            className="block w-full cursor-pointer rounded-lg border border-dashed border-white/15 bg-[#09090B] p-3 text-sm text-zinc-400 file:mr-4 file:cursor-pointer file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-100 hover:file:bg-white/15"
          />
          <p id={`${inputId}-hint`} className={ui.hint}>
            Somente PDF, até {formatBytes(config.maxBytes)}.{currentUrl ? " O arquivo anterior é apagado." : ""}
          </p>
        </div>
        <FormMessage state={state} />
        <div className="flex justify-end">
          <button type="submit" disabled={busy || !file} className={ui.buttonPrimary}>
            {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Upload aria-hidden className="size-4" />}
            {busy ? "Enviando…" : "Publicar PDF"}
          </button>
        </div>
      </form>
    </section>
  );
}
