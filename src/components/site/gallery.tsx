"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Expand, LoaderCircle, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type TouchEvent } from "react";

import { site } from "@/components/site/styles";
import type { PublicMedia } from "@/lib/public-data";

type Filter = "ALL" | "PHOTO" | "VIDEO";
const SWIPE_MIN_PX = 50;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "Todos" },
  { value: "PHOTO", label: "Fotos" },
  { value: "VIDEO", label: "Vídeos" },
];

export function Gallery({ items }: { items: PublicMedia[] }) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [openId, setOpenId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);

  const hasBoth = items.some((item) => item.type === "PHOTO") && items.some((item) => item.type === "VIDEO");
  const visible = filter === "ALL" ? items : items.filter((item) => item.type === filter);
  const photos = visible.filter((item) => item.type === "PHOTO");
  const current = items.find((item) => item.id === openId) ?? null;
  const photoIndex = current?.type === "PHOTO" ? photos.findIndex((item) => item.id === current.id) : -1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (current && !dialog.open) dialog.showModal();
    if (!current && dialog.open) dialog.close();
  }, [current]);

  function step(direction: 1 | -1) {
    if (photoIndex < 0 || photos.length < 2) return;
    setOpenId(photos[(photoIndex + direction + photos.length) % photos.length].id);
  }

  function markLoaded(id: string) {
    setLoaded((current) => (current.has(id) ? current : new Set(current).add(id)));
  }

  /**
   * Pré-carregamento: a foto atual, a anterior e a seguinte ficam montadas ao mesmo tempo,
   * empilhadas, e só a atual aparece. O navegador baixa e decodifica as vizinhas em segundo
   * plano com o mesmo tamanho otimizado (srcset/sizes) da foto ampliada, então trocar de foto é
   * instantâneo. Como cada camada tem key = id, a vizinha já carregada vira a atual sem recarregar.
   */
  const stage =
    photoIndex >= 0
      ? [...new Set([-1, 0, 1].map((offset) => photos[(photoIndex + offset + photos.length) % photos.length]))]
      : [];

  function onTouchStart(event: TouchEvent) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || end === undefined || Math.abs(end - start) < SWIPE_MIN_PX) return;
    step(end < start ? 1 : -1);
  }

  return (
    <>
      {hasBoth ? (
        <div role="group" aria-label="Filtrar galeria" className="mt-10 flex flex-wrap gap-2">
          {FILTERS.map(({ value, label }) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(value)}
                className={`${site.chip} ${active ? "border-brand bg-brand text-ink" : "border-white/10 bg-white/5 text-muted hover:border-white/25 hover:text-fg"}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}

      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(item.id)}
              aria-label={item.type === "VIDEO" ? `Assistir: ${item.title}` : `Ampliar foto: ${item.title}`}
              className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-zinc-800 bg-surface transition-colors hover:border-zinc-600 ${site.focusRing}`}
            >
              {item.type === "PHOTO" || item.thumbnailUrl ? (
                <Image
                  src={item.type === "PHOTO" ? item.url : item.thumbnailUrl!}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(239_68_68/0.3),transparent_60%),radial-gradient(circle_at_80%_90%,rgb(59_130_246/0.3),transparent_55%)]" />
              )}
              <span aria-hidden className="absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/20" />
              <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                {item.type === "VIDEO" ? (
                  <span className="flex size-16 items-center justify-center rounded-full bg-brand text-ink shadow-[0_0_40px_rgba(239,68,68,0.6)] transition-transform group-hover:scale-110">
                    <Play className="size-7 translate-x-0.5 fill-current" />
                  </span>
                ) : (
                  <Expand className="size-7 text-fg opacity-0 drop-shadow transition-opacity group-hover:opacity-100" />
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setOpenId(null)}
        onClick={(event) => event.target === event.currentTarget && setOpenId(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        aria-label={current ? current.title : "Mídia"}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 p-0 text-fg backdrop:bg-ink/80 backdrop:backdrop-blur-sm"
      >
        {current ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <p className="text-sm text-muted tabular-nums">
                {photoIndex >= 0 && photos.length > 1 ? `${photoIndex + 1} / ${photos.length}` : null}
              </p>
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label="Fechar"
                autoFocus
                className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 ${site.focusRing}`}
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>

            <div
              className="relative min-h-0 flex-1"
              onClick={(event) => event.target === event.currentTarget && setOpenId(null)}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {current.type === "PHOTO" ? (
                <>
                  {stage.map((photo) => {
                    const active = photo.id === current.id;
                    return (
                      <Image
                        key={photo.id}
                        src={photo.url}
                        alt={active ? photo.title : ""}
                        aria-hidden={active ? undefined : true}
                        fill
                        sizes="100vw"
                        loading="eager"
                        onLoad={() => markLoaded(photo.id)}
                        onClick={(event) => event.target === event.currentTarget && setOpenId(null)}
                        className={`object-contain p-2 transition-opacity duration-200 sm:p-8 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
                      />
                    );
                  })}
                  {loaded.has(current.id) ? null : (
                    <span role="status" className="pointer-events-none absolute inset-0 flex animate-rise items-center justify-center [animation-delay:150ms]">
                      <span className="flex items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-sm text-muted backdrop-blur">
                        <LoaderCircle aria-hidden className="size-4 animate-spin text-brand" />
                        Carregando foto…
                      </span>
                    </span>
                  )}
                </>
              ) : current.embedUrl ? (
                <div className="flex h-full items-center justify-center px-2 sm:px-8">
                  <div className="aspect-video w-full max-w-6xl overflow-hidden rounded-xl bg-black">
                    <iframe
                      src={current.embedUrl}
                      title={current.title}
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      className="size-full"
                    />
                  </div>
                </div>
              ) : null}

              {photoIndex >= 0 && photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Foto anterior"
                    className={`absolute top-1/2 left-2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 backdrop-blur hover:bg-ink sm:left-6 ${site.focusRing}`}
                  >
                    <ChevronLeft aria-hidden className="size-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Próxima foto"
                    className={`absolute top-1/2 right-2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 backdrop-blur hover:bg-ink sm:right-6 ${site.focusRing}`}
                  >
                    <ChevronRight aria-hidden className="size-6" />
                  </button>
                </>
              ) : null}
            </div>

            {current.type === "VIDEO" ? (
              <div className="px-4 py-4 text-center">
                <a href={current.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
                  Abrir no {current.provider === "vimeo" ? "Vimeo" : "YouTube"}
                  <ExternalLink aria-hidden className="size-4" />
                </a>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
