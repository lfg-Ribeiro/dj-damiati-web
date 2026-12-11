"use client";

import { CircleAlert, CircleCheck, FolderDown, LoaderCircle } from "lucide-react";
import { useState } from "react";

import { site } from "@/components/site/styles";
import type { DownloadPhoto } from "@/lib/public-data";
import { slugify } from "@/lib/slug";

/** Downloads simultâneos: rápido sem sobrecarregar a conexão do celular. */
const CONCURRENCY = 3;

type Status =
  | { kind: "idle" }
  | { kind: "working"; done: number; total: number }
  | { kind: "done"; saved: number; failed: string[] }
  | { kind: "error"; message: string };

/** "DJ Damiati" → "DJ-Damiati-Fotos-Oficiais.zip" */
function zipName(artistName: string) {
  const base = artistName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "Fotos"}-Fotos-Oficiais.zip`;
}

function fileName(photo: DownloadPhoto, index: number) {
  const extension = /\.(jpe?g|png|webp)$/i.exec(new URL(photo.url).pathname)?.[1]?.toLowerCase() ?? "jpg";
  return `${String(index + 1).padStart(2, "0")}-${slugify(photo.title)}.${extension === "jpeg" ? "jpg" : extension}`;
}

/**
 * Monta o ZIP no próprio navegador: baixa cada foto original do Storage e empacota sem
 * recomprimir (JPG/PNG/WebP já são comprimidos). Nada passa pelo servidor do site.
 */
export function DownloadAllPhotos({ photos, artistName }: { photos: DownloadPhoto[]; artistName: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const working = status.kind === "working";

  async function buildZip() {
    const total = photos.length;
    setStatus({ kind: "working", done: 0, total });

    try {
      const { zipSync } = await import("fflate");
      const files: Record<string, Uint8Array> = {};
      const failed: string[] = [];
      let done = 0;
      let next = 0;

      async function worker() {
        while (next < total) {
          const index = next++;
          const photo = photos[index];
          try {
            const response = await fetch(photo.url, { mode: "cors", cache: "force-cache" });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            files[fileName(photo, index)] = new Uint8Array(await response.arrayBuffer());
          } catch {
            failed.push(photo.title);
          }
          done += 1;
          setStatus({ kind: "working", done, total });
        }
      }

      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, total) }, worker));

      const saved = Object.keys(files).length;
      if (saved === 0) {
        setStatus({ kind: "error", message: "Não foi possível baixar as fotos agora. Verifique a conexão ou baixe uma a uma abaixo." });
        return;
      }

      const zip = zipSync(files, { level: 0 });
      const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: "application/zip" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = zipName(artistName);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);

      setStatus({ kind: "done", saved, failed });
    } catch {
      setStatus({ kind: "error", message: "Não foi possível montar o ZIP neste navegador. Baixe as fotos uma a uma abaixo." });
    }
  }

  const percent = working ? Math.round((status.done / status.total) * 100) : 0;

  return (
    <div className="flex flex-col items-start gap-3">
      <button type="button" onClick={buildZip} disabled={working} className={`${site.buttonPrimary} disabled:cursor-wait disabled:opacity-90`}>
        {working ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <FolderDown aria-hidden className="size-5" />}
        {working ? `Preparando ZIP (${status.done}/${status.total} fotos)…` : "Baixar Todas as Fotos (.ZIP)"}
      </button>

      {working ? (
        <div
          role="progressbar"
          aria-label="Preparando o ZIP"
          aria-valuemin={0}
          aria-valuemax={status.total}
          aria-valuenow={status.done}
          className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${percent}%` }} />
        </div>
      ) : null}

      <div aria-live="polite" className="text-sm">
        {status.kind === "done" ? (
          status.failed.length === 0 ? (
            <p className="flex items-center gap-2 text-emerald-300">
              <CircleCheck aria-hidden className="size-4" />
              ZIP pronto com {status.saved} {status.saved === 1 ? "foto" : "fotos"}. Confira seus downloads.
            </p>
          ) : (
            <p className="flex items-start gap-2 text-amber-200">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                ZIP pronto com {status.saved} de {status.saved + status.failed.length} fotos. Não foi possível incluir:{" "}
                {status.failed.join(", ")}. Tente de novo ou baixe essas fotos uma a uma.
              </span>
            </p>
          )
        ) : status.kind === "error" ? (
          <p role="alert" className="flex items-start gap-2 text-red-300">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {status.message}
          </p>
        ) : !working ? (
          <p className="text-muted">
            {photos.length} {photos.length === 1 ? "foto" : "fotos"} em alta resolução, num único arquivo.
          </p>
        ) : null}
      </div>
    </div>
  );
}
