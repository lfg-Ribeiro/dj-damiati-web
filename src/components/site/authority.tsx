import Image from "next/image";
import type { CSSProperties } from "react";

import { SectionHeading } from "@/components/site/section-heading";
import { site } from "@/components/site/styles";
import type { PublicArtist, PublicSettings } from "@/lib/public-data";

/** Itens mínimos por trilha: com poucos artistas a lista se repete, para nunca sobrar vão na tela. */
const MIN_ITEMS_PER_TRACK = 10;
const SECONDS_PER_ITEM = 3;

const card =
  "flex h-14 items-center justify-center rounded-xl border border-zinc-800/80 bg-[#121216]/90 px-5 py-3 transition-colors duration-300 hover:border-zinc-600 sm:h-16 sm:px-6 sm:py-3.5";

/** Card de um artista: logotipo quando houver, senão o nome em tipografia display. Decorativo (ver lista sr-only). */
function ArtistCard({ artist }: { artist: PublicArtist }) {
  return (
    <div className={`group/card ${card}`}>
      {artist.logoUrl ? (
        <Image
          src={artist.logoUrl}
          alt=""
          width={140}
          height={40}
          sizes="140px"
          // Na esteira os logos entram pela lateral: carregar já evita que "pisquem" ao aparecer.
          loading="eager"
          className="h-8 w-auto max-w-[140px] object-contain opacity-80 brightness-110 transition-opacity duration-300 group-hover/card:opacity-100 sm:h-10"
        />
      ) : (
        <span className="font-display text-lg font-extrabold tracking-tight whitespace-nowrap text-zinc-200 uppercase transition-colors duration-300 group-hover/card:text-fg sm:text-xl">
          {artist.name}
        </span>
      )}
    </div>
  );
}

/**
 * Uma cópia da trilha. O espaço entre cards fica dentro de cada item (pr-5/pr-6, o mesmo que
 * gap-5/gap-6): com gap no flex, a emenda entre as duas cópias ficaria com meio espaço a menos.
 */
function Track({ artists }: { artists: PublicArtist[] }) {
  return (
    <ul className="flex shrink-0 flex-nowrap items-center">
      {artists.map((artist, index) => (
        <li key={`${artist.id}-${index}`} className="shrink-0 pr-5 sm:pr-6">
          <ArtistCard artist={artist} />
        </li>
      ))}
    </ul>
  );
}

export function Authority({ settings, artists }: { settings: PublicSettings; artists: PublicArtist[] }) {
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
          <h3 className={`${site.container} mb-8 text-xs font-semibold tracking-[0.3em] text-muted uppercase`}>Já dividiu palco com</h3>

          {/*
            Esteira em 1 linha: trilha com a largura do conteúdo (w-max) e duas cópias idênticas. Ao andar
            50% (translate3d), a segunda cópia ocupa o lugar exato da primeira e o loop recomeça sem salto.
            Roda para todos, inclusive com movimento reduzido no sistema (classe marquee-always).
            É decorativa: leitores de tela leem a lista abaixo, sem nomes repetidos.
          */}
          <div
            aria-hidden
            className="group overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
          >
            <div
              className="marquee-always flex w-max flex-nowrap animate-marquee will-change-transform [animation-duration:var(--marquee-duration)] group-hover:[animation-play-state:paused]"
              style={{ "--marquee-duration": `${track.length * SECONDS_PER_ITEM}s` } as CSSProperties}
            >
              <Track artists={track} />
              <Track artists={track} />
            </div>
          </div>

          {/* Lista real, só para leitores de tela. */}
          <ul className="sr-only">
            {artists.map((artist) => (
              <li key={artist.id}>{artist.name}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
