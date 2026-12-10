import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  FileText,
  ImagePlus,
  Images,
  Package,
  PackagePlus,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { CategoryBadge, VisibilityBadge } from "@/components/admin/badges";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ui } from "@/components/admin/styles";
import { requireUser } from "@/lib/authorization";
import { formatDay, startOfToday } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { hasRole } from "@/lib/roles";

export const metadata: Metadata = { title: "Visão geral" };

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

type Shortcut = { href: string; label: string; icon: LucideIcon; adminOnly?: boolean };

const shortcuts: Shortcut[] = [
  { href: "/admin/agenda/novo", label: "Novo show", icon: CalendarPlus },
  { href: "/admin/modalidades/novo", label: "Nova modalidade", icon: PackagePlus },
  { href: "/admin/midia", label: "Enviar fotos", icon: ImagePlus },
  { href: "/admin/documentos", label: "Atualizar press kit", icon: FileText },
  { href: "/admin/configuracoes", label: "Configurações do site", icon: Settings, adminOnly: true },
  { href: "/admin/usuarios", label: "Gerenciar usuários", icon: Users, adminOnly: true },
];

async function Overview() {
  await connection();
  const user = await requireUser();
  const today = startOfToday();
  const upcomingWhere = { status: "CONFIRMED" as const, eventDate: { gte: today } };

  const [upcomingCount, nextEvents, activePackages, photos, videos, settings] = await Promise.all([
    prisma.event.count({ where: upcomingWhere }),
    prisma.event.findMany({ where: upcomingWhere, orderBy: { eventDate: "asc" }, take: 4 }),
    prisma.servicePackage.count({ where: { active: true } }),
    prisma.mediaItem.count({ where: { type: "PHOTO" } }),
    prisma.mediaItem.count({ where: { type: "VIDEO" } }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { pressKitUrl: true, techRiderUrl: true },
    }),
  ]);

  const documents = [settings?.pressKitUrl, settings?.techRiderUrl].filter(Boolean).length;

  const stats = [
    { label: "Próximos shows", value: upcomingCount, detail: "confirmados", href: "/admin/agenda", icon: CalendarDays },
    { label: "Modalidades", value: activePackages, detail: "ativas no site", href: "/admin/modalidades", icon: Package },
    {
      label: "Galeria",
      value: photos + videos,
      detail: `${plural(photos, "foto", "fotos")}, ${plural(videos, "vídeo", "vídeos")}`,
      href: "/admin/midia",
      icon: Images,
    },
    { label: "Documentos", value: documents, detail: "de 2 publicados", href: "/admin/documentos", icon: FileText },
  ];

  const visibleShortcuts = shortcuts.filter((item) => !item.adminOnly || hasRole(user.role, "ADMIN"));
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Olá, {firstName}</h1>
      <p className="mt-1.5 text-zinc-400">Este é o resumo do site agora.</p>

      <section aria-labelledby="resumo" className="mt-8">
        <h2 id="resumo" className="sr-only">
          Resumo
        </h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(({ label, value, detail, href, icon: Icon }) => (
            <li key={label}>
              <Link
                href={href}
                className={`block h-full rounded-xl border border-white/10 bg-[#121216] p-5 transition-colors hover:border-white/20 ${ui.focusRing}`}
              >
                <span className="flex items-center gap-2 text-sm text-zinc-400">
                  <Icon aria-hidden className="size-4" />
                  {label}
                </span>
                <span className="mt-3 block text-4xl font-bold tabular-nums">{value}</span>
                <span className="mt-1 block text-sm text-zinc-500">{detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="proximos">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="proximos" className="text-lg font-semibold">
              Próximos shows
            </h2>
            <Link href="/admin/agenda" className="flex items-center gap-1 text-sm font-medium text-[#FDBA74] hover:text-[#F97316]">
              Ver agenda <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          {nextEvents.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/15 px-5 py-8 text-center text-sm text-zinc-500">
              Nenhum show confirmado daqui para frente.
            </p>
          ) : (
            <ul className={`${ui.card} divide-y divide-white/10`}>
              {nextEvents.map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/admin/agenda/${event.id}`}
                    className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 hover:bg-white/[0.03] ${ui.focusRing}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{event.title}</span>
                      <span className="block text-sm text-zinc-500">
                        {formatDay(event.eventDate)}
                        {event.startTime ? ` às ${event.startTime}` : ""} · {event.city}/{event.state}
                      </span>
                    </span>
                    <span className="flex gap-2">
                      <CategoryBadge category={event.category} />
                      {event.visibility === "PRIVATE_BLOCKED" ? <VisibilityBadge visibility={event.visibility} /> : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="atalhos">
          <h2 id="atalhos" className="mb-4 text-lg font-semibold">
            Atalhos
          </h2>
          <ul className="grid gap-2">
            {visibleShortcuts.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex h-12 items-center gap-3 rounded-lg border border-white/10 bg-[#121216] px-4 text-sm font-medium transition-colors hover:border-[#F97316]/50 hover:text-[#FDBA74] ${ui.focusRing}`}
                >
                  <Icon aria-hidden className="size-4.5 text-[#F97316]" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview />
    </Suspense>
  );
}
