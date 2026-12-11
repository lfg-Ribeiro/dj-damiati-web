import { Sparkles } from "lucide-react";

import { SectionHeading } from "@/components/site/section-heading";
import { site } from "@/components/site/styles";
import type { PublicSettings } from "@/lib/public-data";

/** Itens mínimos por trilha: com poucos artistas a lista se repete, para nunca sobrar vão na tela. */
const MIN_ITEMS_PER_TRACK = 12;
const SECONDS_PER_ITEM = 3;

function ArtistItems({ artists, compact }: { artists: string[]; compact?: boolean }) {
  const text = compact ? "px-4 text-2xl sm:px-6 sm:text-3xl" : "px-6 text-4xl sm:px-10 sm:text-6xl";
  return artists.map((artist, index) => (
    <li key={`${artist}-${index}`} className="flex items-center">
      <span className={`font-display font-extrabold whitespace-nowrap uppercase ${text}`}>{artist}</span>
      <Sparkles aria-hidden className="size-4 shrink-0 text-brand sm:size-5" />
    </li>
  ));
}

export function Authority({ settings }: { settings: PublicSettings }) {
  const artists = settings.featuredArtists;
  const repeats = Math.max(1, Math.ceil(MIN_ITEMS_PER_TRACK / Math.max(artists.length, 1)));
  const track = Array.from({ length: repeats }, () => artists).flat();

  return (
    <section id="sobre" aria-labelledby="sobre-title" className="relative overflow-hidden border-y border-line bg-surface/40 py-24 sm:py-32">
      <div aria-hidden className="absolute -top-40 -right-40 size-[28rem] rounded-full bg-electric/10 blur-3xl" />
      <div className={`${site.container} reveal relative grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20`}>
        <div>
          <SectionHeading id="sobre-title" eyebrow="Nos maiores palcos" title="Energia que lota a pista" />
          <p className="mt-8 font-display text-2xl leading-snug font-semibold text-balance sm:text-3xl">
            <span className="text-brand">“</span>
            {settings.bioShort}
            <span className="text-brand">”</span>
          </p>
        </div>
        <p className="self-end text-lg leading-relaxed text-pretty whitespace-pre-line text-muted">{settings.bioFull}</p>
      </div>

      {artists.length > 0 ? (
        <div className="mt-20">
          <p className={`${site.container} mb-6 text-xs font-semibold tracking-[0.3em] text-muted uppercase`}>Já dividiu palco com</p>
          {/*
            Trilha com largura do conteúdo (w-max) e duas cópias idênticas: ao andar 50%, a segunda
            cópia ocupa exatamente o lugar da primeira e o loop recomeça sem salto.
            A trilha é decorativa (aria-hidden); a lista abaixo dela é a que leitores de tela leem.
          */}
          <div
            aria-hidden
            className="group overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:hidden"
          >
            <div
              className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
              style={{ animationDuration: `${track.length * SECONDS_PER_ITEM}s` }}
            >
              <ul className="flex shrink-0 items-center">
                <ArtistItems artists={track} />
              </ul>
              <ul className="flex shrink-0 items-center">
                <ArtistItems artists={track} />
              </ul>
            </div>
          </div>
          {/* Movimento reduzido: a mesma lista, parada e quebrando em linhas. */}
          <ul className="sr-only motion-reduce:not-sr-only motion-reduce:flex motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4 motion-reduce:border-y motion-reduce:border-line motion-reduce:px-5 motion-reduce:py-6">
            <ArtistItems artists={artists} compact />
          </ul>
        </div>
      ) : null}
    </section>
  );
}
