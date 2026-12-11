"use client";

import type { FeaturedArtist } from "@prisma/client";
import { ImageUp, LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition, type FormEvent } from "react";

import { CheckboxField, TextField } from "@/components/admin/fields";
import { FormMessage } from "@/components/admin/form-message";
import { LogoPreview } from "@/components/admin/logo-preview";
import { ui } from "@/components/admin/styles";
import { uploadToStorage } from "@/components/admin/upload-file";
import { fieldError, type ActionState } from "@/lib/action-state";
import { checkUpload, formatBytes, UPLOAD_KINDS } from "@/lib/uploads";

type SaveAction = (input: { name: string; active: boolean; logoPath: string | null; removeLogo: boolean }) => Promise<ActionState>;

const logoKind = UPLOAD_KINDS.artistLogo;

export function ArtistForm({ action, artist }: { action: SaveAction; artist?: FeaturedArtist }) {
  const [state, setState] = useState<ActionState>({});
  const [pending, startTransition] = useTransition();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const err = (name: string) => fieldError(state, name);

  // Libera a prévia anterior da memória ao trocar de arquivo ou sair da página.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const currentLogo = removeLogo ? null : (preview ?? artist?.logoUrl ?? null);

  function chooseFile(next: File | null) {
    if (next) {
      const problem = checkUpload("artistLogo", next.type, next.size);
      if (problem) {
        setState({ message: problem, fieldErrors: { logo: [problem] } });
        return;
      }
    }
    setPreview(next ? URL.createObjectURL(next) : null);
    setFile(next);
    setRemoveLogo(false);
    setState({});
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const active = form.get("active") === "on";

    startTransition(async () => {
      try {
        const logoPath = file ? await uploadToStorage("artistLogo", file) : null;
        const result = await action({ name, active, logoPath, removeLogo: removeLogo && !file });
        setState(result);
      } catch (error) {
        setState({ message: error instanceof Error ? error.message : "Falha no envio do logotipo." });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`${ui.card} space-y-6 p-5 sm:p-8`}>
      <FormMessage state={state} />

      <TextField name="name" label="Nome artístico" defaultValue={artist?.name} error={err("name")} required maxLength={80} />

      <div>
        <p className={ui.label}>Logotipo</p>
        <div className="flex flex-wrap items-center gap-4">
          {currentLogo ? (
            <LogoPreview src={currentLogo} alt={`Logotipo de ${artist?.name ?? "artista"}`} className="h-24 w-48" />
          ) : (
            <span className="flex h-24 w-48 items-center justify-center rounded-lg border border-dashed border-white/15 text-sm text-zinc-500">
              Sem logotipo
            </span>
          )}
          <div className="flex flex-col gap-2">
            <label className={`${ui.buttonSecondary} cursor-pointer`}>
              <ImageUp aria-hidden className="size-4" />
              {currentLogo ? "Trocar logotipo" : "Escolher logotipo"}
              <input
                type="file"
                accept={logoKind.accept}
                className="sr-only"
                aria-describedby="logo-hint"
                onChange={(event) => {
                  chooseFile(event.target.files?.[0] ?? null);
                  // Permite escolher o mesmo arquivo de novo depois de descartá-lo.
                  event.target.value = "";
                }}
              />
            </label>
            {currentLogo ? (
              <button
                type="button"
                onClick={() => {
                  if (file) chooseFile(null);
                  else setRemoveLogo(true);
                }}
                className={ui.buttonGhostDanger}
              >
                <X aria-hidden className="size-4" />
                {file ? "Descartar arquivo escolhido" : "Remover logotipo"}
              </button>
            ) : removeLogo ? (
              <button type="button" onClick={() => setRemoveLogo(false)} className={ui.buttonGhost}>
                Desfazer remoção
              </button>
            ) : null}
          </div>
        </div>
        {err("logo") ? (
          <p className={ui.error}>{err("logo")}</p>
        ) : (
          <p id="logo-hint" className={ui.hint}>
            Opcional. PNG transparente, WebP ou JPG, até {formatBytes(logoKind.maxBytes)}. Sem logotipo, o site mostra o nome.
            {removeLogo ? " O logotipo atual será apagado ao salvar." : ""}
          </p>
        )}
      </div>

      <CheckboxField
        name="active"
        label="Mostrar no site"
        defaultChecked={artist?.active ?? true}
        hint="Artistas ocultos continuam salvos aqui, mas saem da esteira da página inicial."
      />

      <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-6">
        <Link href="/admin/artistas" className={ui.buttonSecondary}>
          Cancelar
        </Link>
        <button type="submit" disabled={pending} className={ui.buttonPrimary}>
          {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          {pending ? "Salvando…" : artist ? "Salvar alterações" : "Adicionar artista"}
        </button>
      </div>
    </form>
  );
}
