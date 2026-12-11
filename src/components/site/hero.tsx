import { ArrowDown, CalendarCheck, MapPin } from "lucide-react";
import Image from "next/image";

import { site } from "@/components/site/styles";
import type { PublicEvent, PublicMedia, PublicSettings } from "@/lib/public-data";

/** Sem foto destacada: monograma com equalizador minimalista. */
function Monogram({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const bars = [0.55, 0.9, 0.4, 1, 0.65, 0.8, 0.35, 0.95, 0.5, 0.75, 0.45, 0.85];

  return (
    <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-10 bg-[radial-gradient(circle_at_30%_20%,rgb(239_68_68/0.18),transparent_55%),radial-gradient(circle_at_75%_85%,rgb(59_130_246/0.18),transparent_55%)]">
      <span className="font-display text-[8rem] leading-none font-extrabold tracking-tighter sm:text-[10rem]">
        {initials}
        <span className="text-brand">.</span>
      </span>
      <span className="flex h-16 items-end gap-1.5">
        {bars.map((height, index) => (
          <span
            key={index}
            className={`w-2 origin-bottom animate-eq rounded-full ${index % 3 === 1 ? "bg-electric" : "bg-brand"}`}
            style={{ height: `${height * 100}%`, animationDelay: `${-index * 0.17}s` }}
          />
        ))}
      </span>
    </div>
  );
}

export function Hero({
  settings,
  photo,
  nextEvent,
  bookedDates,
}: {
  settings: PublicSettings;
  photo: PublicMedia | null;
  nextEvent: PublicEvent | null;
  bookedDates: number;
}) {
  const [firstWord, ...rest] = settings.artistName.trim().split(/\s+/);

  return (
    <section id="topo" aria-labelledby="hero-title" className="relative isolate overflow-hidden lg:min-h-[100svh]">
      <div aria-hidden className="absolute top-0 -left-40 -z-10 size-[36rem] rounded-full bg-brand/10 blur-[120px]" />
      <div aria-hidden className="absolute -right-40 bottom-0 -z-10 size-[36rem] rounded-full bg-electric/10 blur-[120px]" />

      <div className={`${site.container} grid grid-cols-1 items-center gap-12 pt-28 pb-16 sm:pt-32 lg:min-h-[100svh] lg:grid-cols-12 lg:gap-10 lg:py-28`}>
        <div className="lg:col-span-7">
          <p className="flex animate-rise items-center gap-2 text-sm font-medium text-muted">
            <MapPin aria-hidden className="size-4 text-brand" />
            {settings.baseCity}
          </p>

          <h1
            id="hero-title"
            className="mt-5 animate-rise font-display text-5xl leading-[0.9] font-extrabold tracking-tighter uppercase [animation-delay:80ms] sm:text-6xl lg:text-[3.75rem] xl:text-[4.25rem]"
          >
            {rest.length ? <span className="block">{firstWord}</span> : null}
            <span className="block">
              {rest.length ? rest.join(" ") : firstWord}
              <span className="text-brand">.</span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl animate-rise text-xl text-pretty text-zinc-300 [animation-delay:160ms] sm:text-2xl">{settings.tagline}</p>

          <div className="mt-10 flex animate-rise flex-wrap gap-3 [animation-delay:240ms]">
            <a href="#contratar" className={site.buttonPrimary}>
              <CalendarCheck aria-hidden className="size-5" />
              Verificar Disponibilidade
            </a>
            <a href="#agenda" className={site.buttonOutline}>
              Ver Próximos Shows
              <ArrowDown aria-hidden className="size-4" />
            </a>
          </div>

          {nextEvent || bookedDates > 0 ? (
            <div className="mt-12 flex animate-rise flex-wrap gap-x-10 gap-y-4 border-t border-zinc-800 pt-6 text-sm [animation-delay:320ms]">
              {nextEvent ? (
                <p>
                  <span className="block text-xs tracking-[0.2em] text-muted uppercase">Próximo show</span>
                  <span className="mt-1 block font-semibold">
                    {nextEvent.day} {nextEvent.month} · {nextEvent.city}/{nextEvent.state}
                  </span>
                </p>
              ) : null}
              {bookedDates > 0 ? (
                <p>
                  <span className="block text-xs tracking-[0.2em] text-muted uppercase">Agenda</span>
                  <span className="mt-1 flex items-center gap-2 font-semibold">
                    <span aria-hidden className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-brand" />
                    </span>
                    {bookedDates} {bookedDates === 1 ? "data confirmada" : "datas confirmadas"} — garanta a sua
                  </span>
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="relative mx-auto w-full max-w-md animate-rise [animation-delay:200ms] lg:col-span-5 lg:max-w-none">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(circle_at_20%_15%,rgb(239_68_68/0.35),transparent_60%),radial-gradient(circle_at_85%_90%,rgb(59_130_246/0.35),transparent_60%)] blur-2xl" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-zinc-800 bg-surface shadow-2xl">
            {photo ? (
              <Image
                src={photo.url}
                alt={photo.title}
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 28rem, 100vw"
                className="object-cover object-top"
              />
            ) : (
              <Monogram name={settings.artistName} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
