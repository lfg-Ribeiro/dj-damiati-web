import { ArrowDown, ArrowUp, Eye, EyeOff, Mic2, Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/admin/badges";
import { EmptyState } from "@/components/admin/empty-state";
import { LogoPreview } from "@/components/admin/logo-preview";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ui } from "@/components/admin/styles";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { deleteArtistAction, moveArtistAction, toggleArtistAction } from "./actions";

export const metadata: Metadata = { title: "Artistas" };

async function Artists() {
  await connection();
  await requireUser();

  const artists = await prisma.featuredArtist.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  if (artists.length === 0) {
    return (
      <EmptyState icon={Mic2} title="Nenhum artista cadastrado.">
        <Link href="/admin/artistas/novo" className="text-[#FCA5A5] underline-offset-4 hover:underline">
          Adicionar o primeiro
        </Link>
        <p className="mt-2">
          Já tinha artistas nas configurações? Rode <code>npx tsx --env-file=.env scripts/migrate-artists.ts</code>.
        </p>
      </EmptyState>
    );
  }

  return (
    <ol className={`${ui.card} divide-y divide-white/10`}>
      {artists.map((artist, index) => (
        <li key={artist.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
          <span className="w-6 shrink-0 text-center text-sm font-bold tabular-nums text-zinc-500">{index + 1}</span>

          {artist.logoUrl ? (
            <LogoPreview src={artist.logoUrl} alt={`Logotipo de ${artist.name}`} />
          ) : (
            <span className="flex h-14 w-28 shrink-0 items-center justify-center rounded-lg bg-[#09090B] px-2 text-center text-xs text-zinc-500 ring-1 ring-white/10">
              Sem logotipo
            </span>
          )}

          <div className={`min-w-0 flex-1 basis-40 ${artist.active ? "" : "opacity-60"}`}>
            <p className="truncate font-semibold">{artist.name}</p>
            <div className="mt-1">
              <Badge tone={artist.active ? "green" : "zinc"}>{artist.active ? "Ativo" : "Oculto"}</Badge>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-start gap-1">
            <ActionButton
              action={moveArtistAction.bind(null, artist.id, -1)}
              className={ui.iconButton}
              label={`Subir ${artist.name}`}
              disabled={index === 0}
            >
              <ArrowUp aria-hidden className="size-4" />
            </ActionButton>
            <ActionButton
              action={moveArtistAction.bind(null, artist.id, 1)}
              className={ui.iconButton}
              label={`Descer ${artist.name}`}
              disabled={index === artists.length - 1}
            >
              <ArrowDown aria-hidden className="size-4" />
            </ActionButton>
            <ActionButton
              action={toggleArtistAction.bind(null, artist.id)}
              className={ui.iconButton}
              label={artist.active ? `Ocultar ${artist.name}` : `Mostrar ${artist.name}`}
            >
              {artist.active ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
            </ActionButton>
            <Link href={`/admin/artistas/${artist.id}`} className={ui.iconButton} aria-label={`Editar ${artist.name}`}>
              <Pencil aria-hidden className="size-4" />
            </Link>
            <ActionButton
              action={deleteArtistAction.bind(null, artist.id)}
              className={ui.iconButtonDanger}
              label={`Excluir ${artist.name}`}
              confirm={{
                title: "Excluir este artista?",
                description: `"${artist.name}" sai da esteira do site${artist.logoUrl ? " e o logotipo é apagado do armazenamento" : ""}. Para só esconder, use o botão de olho.`,
                confirmLabel: "Excluir artista",
              }}
            >
              <Trash2 aria-hidden className="size-4" />
            </ActionButton>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function ArtistsPage() {
  return (
    <>
      <PageHeader
        title="Artistas"
        description="Quem já dividiu palco com o DJ. Aparecem na esteira da página inicial, nesta ordem; só os ativos ficam visíveis."
        actions={
          <Link href="/admin/artistas/novo" className={ui.buttonPrimary}>
            <Plus aria-hidden className="size-4" />
            Novo artista
          </Link>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <Artists />
      </Suspense>
    </>
  );
}
