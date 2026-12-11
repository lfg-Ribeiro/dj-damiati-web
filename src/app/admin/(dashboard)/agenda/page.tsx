import type { Prisma } from "@prisma/client";
import { CalendarDays, Pencil, Plus, Star, Ticket, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ActionButton } from "@/components/admin/action-button";
import { CategoryBadge, StatusBadge, VisibilityBadge } from "@/components/admin/badges";
import { EmptyState } from "@/components/admin/empty-state";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ui } from "@/components/admin/styles";
import { requireUser } from "@/lib/authorization";
import { dayParts, startOfToday } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

import { deleteEventAction } from "./actions";

export const metadata: Metadata = { title: "Agenda" };

const filters = {
  proximos: { label: "Próximos", empty: "Nenhum show daqui para frente." },
  realizados: { label: "Realizados", empty: "Nenhum show passado ainda." },
  todos: { label: "Todos", empty: "Nenhum show cadastrado." },
} as const;

type Filter = keyof typeof filters;

type PageProps = { searchParams: Promise<{ filtro?: string | string[] }> };

async function Agenda({ searchParams }: PageProps) {
  await connection();
  await requireUser();

  const { filtro } = await searchParams;
  const filter: Filter = typeof filtro === "string" && filtro in filters ? (filtro as Filter) : "proximos";
  const today = startOfToday();

  const query: Record<Filter, Prisma.EventFindManyArgs> = {
    proximos: { where: { eventDate: { gte: today } }, orderBy: [{ eventDate: "asc" }, { startTime: "asc" }] },
    realizados: { where: { eventDate: { lt: today } }, orderBy: [{ eventDate: "desc" }, { startTime: "desc" }] },
    todos: { orderBy: [{ eventDate: "desc" }, { startTime: "desc" }] },
  };
  const events = await prisma.event.findMany(query[filter]);

  return (
    <>
      <PageHeader
        title="Agenda"
        description="Shows confirmados e datas bloqueadas. Datas bloqueadas aparecem no site como ocupadas, sem detalhes."
        actions={
          <Link href="/admin/agenda/novo" className={ui.buttonPrimary}>
            <Plus aria-hidden className="size-4" />
            Novo show
          </Link>
        }
      />

      <FilterTabs
        label="Filtrar shows"
        current={filter}
        tabs={(Object.keys(filters) as Filter[]).map((value) => ({
          value,
          label: filters[value].label,
          href: value === "proximos" ? "/admin/agenda" : `/admin/agenda?filtro=${value}`,
        }))}
      />

      {events.length === 0 ? (
        <EmptyState icon={CalendarDays} title={filters[filter].empty}>
          <Link href="/admin/agenda/novo" className="text-[#FCA5A5] underline-offset-4 hover:underline">
            Cadastrar um show
          </Link>
        </EmptyState>
      ) : (
        <ul className={`${ui.card} divide-y divide-white/10`}>
          {events.map((event) => {
            const date = dayParts(event.eventDate);
            return (
              <li key={event.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4 sm:px-5">
                <div className="flex w-16 shrink-0 flex-col items-center rounded-lg bg-[#09090B] py-2 text-center ring-1 ring-white/10">
                  <span className="text-xs text-zinc-500 uppercase">{date.weekday}</span>
                  <span className="text-2xl leading-tight font-bold tabular-nums">{date.day}</span>
                  <span className="text-xs text-zinc-400 uppercase">
                    {date.month} {date.year.slice(2)}
                  </span>
                </div>

                <div className="min-w-0 flex-1 basis-56">
                  <p className="flex items-center gap-2 font-semibold">
                    <span className="truncate">{event.title}</span>
                    {event.featured ? (
                      <Star aria-label="Em destaque" className="size-4 shrink-0 fill-[#EF4444] text-[#EF4444]" />
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-400">
                    {[event.startTime, event.venue, `${event.city}/${event.state}`].filter(Boolean).join(" · ")}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <CategoryBadge category={event.category} />
                    <StatusBadge status={event.status} />
                    <VisibilityBadge visibility={event.visibility} />
                    {event.ticketUrl ? (
                      <a
                        href={event.ticketUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold text-[#FCA5A5] ring-1 ring-white/15 ring-inset hover:bg-white/5"
                      >
                        <Ticket aria-hidden className="size-3.5" />
                        Ingressos
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="ml-auto flex items-start gap-1">
                  <Link href={`/admin/agenda/${event.id}`} className={ui.buttonGhost}>
                    <Pencil aria-hidden className="size-4" />
                    Editar
                  </Link>
                  <ActionButton
                    action={deleteEventAction.bind(null, event.id)}
                    className={ui.buttonGhostDanger}
                    label={`Excluir ${event.title}`}
                    confirm={{
                      title: "Excluir este show?",
                      description: `"${event.title}" sai da agenda e do site. Isso não pode ser desfeito.`,
                      confirmLabel: "Excluir show",
                    }}
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </ActionButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function AgendaPage(props: PageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Agenda {...props} />
    </Suspense>
  );
}
