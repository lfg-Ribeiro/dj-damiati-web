import type { Role } from "@prisma/client";
import { CalendarDays, Images, LogOut, Package, Users, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { logoutAction } from "@/app/admin/actions";
import { siteConfig } from "@/config/site";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: `Painel | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
};

const roleBadgeClass: Record<Role, string> = {
  ADMIN: "bg-orange-500 text-zinc-950",
  EDITOR: "bg-zinc-700 text-zinc-100",
};

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

async function getSummary() {
  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const [events, upcomingEvents, packages, activePackages, media, videos, users, activeUsers] =
    await Promise.all([
      prisma.event.count(),
      prisma.event.count({ where: { status: "CONFIRMED", eventDate: { gte: todayStart } } }),
      prisma.servicePackage.count(),
      prisma.servicePackage.count({ where: { active: true } }),
      prisma.mediaItem.count(),
      prisma.mediaItem.count({ where: { type: "VIDEO" } }),
      prisma.user.count(),
      prisma.user.count({ where: { active: true } }),
    ]);

  const photos = media - videos;

  return [
    {
      label: "Eventos",
      value: events,
      detail: plural(upcomingEvents, "próximo confirmado", "próximos confirmados"),
      icon: CalendarDays,
    },
    {
      label: "Pacotes",
      value: packages,
      detail: plural(activePackages, "ativo", "ativos"),
      icon: Package,
    },
    {
      label: "Mídias",
      value: media,
      detail: `${plural(photos, "foto", "fotos")}, ${plural(videos, "vídeo", "vídeos")}`,
      icon: Images,
    },
    {
      label: "Usuários",
      value: users,
      detail: plural(activeUsers, "ativo", "ativos"),
      icon: Users,
    },
  ] satisfies { label: string; value: number; detail: string; icon: LucideIcon }[];
}

async function Dashboard() {
  await connection();
  const user = await requireUser();
  const summary = await getSummary();

  return (
    <>
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
          <p className="text-lg font-black tracking-tighter uppercase">{siteConfig.brandName}</p>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 px-4 text-sm font-medium text-zinc-200 transition-colors outline-none hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              <LogOut aria-hidden className="size-4" />
              Sair
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <section aria-label="Sua conta">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {user.name}
            </h1>
            <span
              className={`rounded px-2 py-0.5 text-xs font-bold ${roleBadgeClass[user.role]}`}
            >
              {user.role}
            </span>
          </div>
          <p className="mt-2 break-all text-zinc-400">{user.email}</p>
        </section>

        <section aria-labelledby="resumo" className="mt-12">
          <h2 id="resumo" className="text-lg font-semibold">
            Resumo do site
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-zinc-800 bg-zinc-800 lg:grid-cols-4">
            {summary.map(({ label, value, detail, icon: Icon }) => (
              <div key={label} className="bg-[#09090B] p-5">
                <dt className="flex items-center gap-2 text-sm text-zinc-400">
                  <Icon aria-hidden className="size-4" />
                  {label}
                </dt>
                <dd className="mt-3 text-4xl font-bold tabular-nums">{value}</dd>
                <dd className="mt-1 text-sm text-zinc-400">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="min-h-dvh w-full bg-[#09090B] font-sans text-zinc-100 scheme-dark">
      <Suspense>
        <Dashboard />
      </Suspense>
    </div>
  );
}
