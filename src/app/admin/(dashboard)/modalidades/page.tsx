import { Eye, EyeOff, Package, Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/admin/badges";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ui } from "@/components/admin/styles";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { deleteServicePackageAction, toggleServicePackageAction } from "./actions";

export const metadata: Metadata = { title: "Modalidades" };

async function ServicePackages() {
  await connection();
  await requireUser();

  const packages = await prisma.servicePackage.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  if (packages.length === 0) {
    return (
      <EmptyState icon={Package} title="Nenhuma modalidade cadastrada.">
        <Link href="/admin/modalidades/novo" className="text-[#FDBA74] underline-offset-4 hover:underline">
          Criar a primeira
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul className="grid gap-3">
      {packages.map((item) => (
        <li key={item.id} className={`${ui.card} flex flex-wrap items-start gap-x-5 gap-y-4 p-5 ${item.active ? "" : "opacity-70"}`}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#09090B] text-sm font-bold tabular-nums text-zinc-400 ring-1 ring-white/10">
            {item.displayOrder}
          </span>

          <div className="min-w-0 flex-1 basis-64">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">{item.title}</h2>
              <Badge tone={item.active ? "green" : "zinc"}>{item.active ? "Ativa" : "Inativa"}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-zinc-400">{item.subtitle}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Estilos musicais">
              {item.musicalStyles.map((style) => (
                <li key={style} className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-zinc-300">
                  {style}
                </li>
              ))}
            </ul>
          </div>

          <div className="ml-auto flex items-start gap-1">
            <ActionButton
              action={toggleServicePackageAction.bind(null, item.id)}
              className={ui.buttonGhost}
              label={item.active ? `Desativar ${item.title}` : `Ativar ${item.title}`}
            >
              {item.active ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
              {item.active ? "Desativar" : "Ativar"}
            </ActionButton>
            <Link href={`/admin/modalidades/${item.id}`} className={ui.buttonGhost}>
              <Pencil aria-hidden className="size-4" />
              Editar
            </Link>
            <ActionButton
              action={deleteServicePackageAction.bind(null, item.id)}
              className={ui.buttonGhostDanger}
              label={`Excluir ${item.title}`}
              confirm={{
                title: "Excluir esta modalidade?",
                description: `"${item.title}" sai do site. Se quiser só escondê-la por um tempo, use Desativar.`,
                confirmLabel: "Excluir modalidade",
              }}
            >
              <Trash2 aria-hidden className="size-4" />
            </ActionButton>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ServicePackagesPage() {
  return (
    <>
      <PageHeader
        title="Modalidades"
        description="Formatos de contratação mostrados no site. Só as ativas aparecem para o público."
        actions={
          <Link href="/admin/modalidades/novo" className={ui.buttonPrimary}>
            <Plus aria-hidden className="size-4" />
            Nova modalidade
          </Link>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <ServicePackages />
      </Suspense>
    </>
  );
}
