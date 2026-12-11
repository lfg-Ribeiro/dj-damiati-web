"use client";

import type { EventCategory } from "@prisma/client";
import { Lock, MapPin, Star, Ticket } from "lucide-react";
import { useState } from "react";

import { categoryClass } from "@/components/site/category";
import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";
import { eventCategoryLabels } from "@/lib/labels";
import type { PublicEvent } from "@/lib/public-data";

const FILTERS: (EventCategory | "ALL")[] = ["ALL", "UNIVERSITARIO", "CASAMENTO", "CORPORATIVO", "ELETRONICO"];
const INITIAL_VISIBLE = 8;

export function AgendaList({ events, whatsappHref }: { events: PublicEvent[]; whatsappHref: string }) {
  const [filter, setFilter] = useState<EventCategory | "ALL">("ALL");
  const [expanded, setExpanded] = useState(false);

  const filters = events.some((event) => event.category === "OUTRO") ? [...FILTERS, "OUTRO" as const] : FILTERS;
  const filtered = filter === "ALL" ? events : events.filter((event) => event.category === filter);
  const visible = expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE);

  return (
    <div className="mt-12">
      <div role="group" aria-label="Filtrar por categoria" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((value) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setFilter(value);
                setExpanded(false);
              }}
              className={`${site.chip} shrink-0 ${active ? "border-brand bg-brand text-ink" : "border-white/10 bg-white/5 text-muted hover:border-white/25 hover:text-fg"}`}
            >
              {value === "ALL" ? "Todos" : eventCategoryLabels[value]}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center">
          <p className="font-display text-2xl font-bold uppercase">Agenda aberta nesta categoria</p>
          <p className="mt-2 text-muted">Ainda há datas livres. Consulte a sua antes que alguém reserve.</p>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${site.buttonPrimary} mt-6`}>
            <WhatsappIcon />
            Consultar data
          </a>
        </div>
      ) : (
        <ol className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface/60" aria-live="polite">
          {visible.map((event) => (
            <li
              key={event.id}
              className={`grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-4 p-5 transition-colors sm:grid-cols-[6rem_1fr_auto] sm:px-8 sm:py-6 ${event.isPrivate ? "bg-[repeating-linear-gradient(135deg,transparent,transparent_12px,rgba(255,255,255,0.015)_12px,rgba(255,255,255,0.015)_24px)]" : "hover:bg-white/[0.02]"}`}
            >
              <time dateTime={event.date} className="text-center">
                <span className="block text-xs font-semibold tracking-[0.2em] text-muted uppercase">{event.weekday}</span>
                <span className="block font-display text-4xl leading-none font-extrabold tabular-nums sm:text-5xl">{event.day}</span>
                <span className="block text-xs font-bold tracking-[0.2em] text-brand uppercase">
                  {event.month} {event.year.slice(2)}
                </span>
              </time>

              <div className="min-w-0">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase sm:text-xl">
                  {event.isPrivate ? (
                    <>
                      <Lock aria-hidden className="size-4 shrink-0 text-muted" />
                      <span>Data Reservada — Evento Privado</span>
                    </>
                  ) : (
                    <>
                      <span className="truncate">{event.title}</span>
                      {event.featured ? <Star aria-label="Destaque" className="size-4 shrink-0 fill-brand text-brand" /> : null}
                    </>
                  )}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                  <MapPin aria-hidden className="size-3.5 text-brand" />
                  {[`${event.city}/${event.state}`, event.venue, event.startTime && `${event.startTime}h`].filter(Boolean).join(" · ")}
                </p>
                <span className={`mt-3 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryClass[event.category]}`}>
                  {eventCategoryLabels[event.category]}
                </span>
              </div>

              <div className="col-span-2 sm:col-span-1 sm:justify-self-end">
                {event.ticketUrl ? (
                  <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer" className={`${site.buttonPrimary} ${site.buttonSmall} w-full sm:w-auto`}>
                    <Ticket aria-hidden className="size-4" />
                    Ingressos
                  </a>
                ) : event.isPrivate ? (
                  <span className="inline-flex h-10 items-center rounded-full border border-white/10 px-4 text-sm text-muted">Reservado</span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}

      {filtered.length > INITIAL_VISIBLE && !expanded ? (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setExpanded(true)} className={site.buttonSecondary}>
            Ver todas as {filtered.length} datas
          </button>
        </div>
      ) : null}
    </div>
  );
}
