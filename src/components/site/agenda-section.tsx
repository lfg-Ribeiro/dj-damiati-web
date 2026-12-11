import { CalendarHeart } from "lucide-react";

import { AgendaList } from "@/components/site/agenda-list";
import { SectionHeading } from "@/components/site/section-heading";
import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";
import type { PublicEvent } from "@/lib/public-data";

export function AgendaSection({ events, whatsappHref }: { events: PublicEvent[]; whatsappHref: string }) {
  return (
    <section id="agenda" aria-labelledby="agenda-title" className="relative py-24 sm:py-32">
      <div aria-hidden className="absolute top-1/3 -left-40 size-96 rounded-full bg-electric/10 blur-3xl" />
      <div className={`${site.container} relative`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="agenda-title"
            eyebrow="Agenda & disponibilidade"
            title="Próximos shows"
            description="Datas reservadas aparecem sem detalhes, para preservar eventos privados. As demais ainda estão livres."
          />
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={site.buttonSecondary}>
            <WhatsappIcon className="size-4" />
            Minha data está livre?
          </a>
        </div>

        {events.length > 0 ? (
          <AgendaList events={events} whatsappHref={whatsappHref} />
        ) : (
          <div className="mt-12 rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
            <CalendarHeart aria-hidden className="mx-auto size-10 text-brand" />
            <p className="mt-4 font-display text-3xl font-extrabold uppercase">Agenda aberta</p>
            <p className="mx-auto mt-2 max-w-md text-muted">As próximas datas estão sendo fechadas agora. Garanta a sua primeiro.</p>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${site.buttonPrimary} mt-8`}>
              <WhatsappIcon />
              Reservar minha data
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
