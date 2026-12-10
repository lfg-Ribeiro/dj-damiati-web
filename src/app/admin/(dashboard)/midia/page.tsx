import type { MediaItem } from "@prisma/client";
import { Clapperboard, ExternalLink, ImageIcon, Pencil, Star, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ActionButton } from "@/components/admin/action-button";
import { CategoryBadge } from "@/components/admin/badges";
import { EmptyState } from "@/components/admin/empty-state";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { PhotoUploader } from "@/components/admin/photo-uploader";
import { ui } from "@/components/admin/styles";
import { VideoForm } from "@/components/admin/video-form";
import { requireUser } from "@/lib/authorization";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

import { deleteMediaItemAction, saveVideoAction, toggleMediaFeaturedAction } from "./actions";

export const metadata: Metadata = { title: "Fotos e vídeos" };

type Tab = "fotos" | "videos";
type PageProps = { searchParams: Promise<{ aba?: string | string[] }> };

function FeaturedToggle({ item }: { item: MediaItem }) {
  return (
    <ActionButton
      action={toggleMediaFeaturedAction.bind(null, item.id)}
      className={ui.iconButton}
      label={item.featured ? `Tirar destaque de ${item.title}` : `Destacar ${item.title}`}
    >
      <Star aria-hidden className={`size-4 ${item.featured ? "fill-[#F97316] text-[#F97316]" : ""}`} />
    </ActionButton>
  );
}

function DeleteMedia({ item, noun }: { item: MediaItem; noun: "foto" | "vídeo" }) {
  return (
    <ActionButton
      action={deleteMediaItemAction.bind(null, item.id)}
      className={ui.iconButtonDanger}
      label={`Excluir ${item.title}`}
      confirm={{
        title: `Excluir ${noun === "foto" ? "esta foto" : "este vídeo"}?`,
        description:
          noun === "foto"
            ? `"${item.title}" sai do site e o arquivo é apagado do armazenamento. Isso não pode ser desfeito.`
            : `"${item.title}" sai do site. O vídeo continua no ${item.url.includes("vimeo") ? "Vimeo" : "YouTube"}.`,
        confirmLabel: `Excluir ${noun}`,
      }}
    >
      <Trash2 aria-hidden className="size-4" />
    </ActionButton>
  );
}

async function Photos() {
  const photos = await prisma.mediaItem.findMany({
    where: { type: "PHOTO" },
    orderBy: [{ featured: "desc" }, { displayOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-8">
      <PhotoUploader />
      {photos.length === 0 ? (
        <EmptyState icon={ImageIcon} title="Nenhuma foto na galeria." />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo.id} className={`${ui.card} overflow-hidden`}>
              <a href={photo.url} target="_blank" rel="noopener noreferrer" className={`relative block aspect-[4/3] bg-[#09090B] ${ui.focusRing}`}>
                <Image src={photo.url} alt={photo.title} fill unoptimized sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
              </a>
              <div className="p-3">
                <p className="truncate text-sm font-medium" title={photo.title}>
                  {photo.title}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <CategoryBadge category={photo.category} />
                  <div className="flex">
                    <FeaturedToggle item={photo} />
                    <DeleteMedia item={photo} noun="foto" />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function Videos() {
  const videos = await prisma.mediaItem.findMany({
    where: { type: "VIDEO" },
    orderBy: [{ featured: "desc" }, { displayOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
      <VideoForm action={saveVideoAction.bind(null, null)} />
      {videos.length === 0 ? (
        <EmptyState icon={Clapperboard} title="Nenhum vídeo cadastrado." />
      ) : (
        <ul className={`${ui.card} divide-y divide-white/10`}>
          {videos.map((video) => (
            <li key={video.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-md bg-[#09090B] ring-1 ring-white/10">
                {video.thumbnailUrl ? (
                  <Image src={video.thumbnailUrl} alt="" fill unoptimized sizes="8rem" className="object-cover" />
                ) : (
                  <Clapperboard aria-hidden className="absolute inset-0 m-auto size-6 text-zinc-600" />
                )}
              </div>
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-medium">{video.title}</p>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 text-sm text-zinc-500 hover:text-zinc-300"
                >
                  <span className="truncate">{video.url.replace(/^https:\/\/(www\.)?/, "")}</span>
                  <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                </a>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CategoryBadge category={video.category} />
                  {video.eventDate ? <span className="text-xs text-zinc-500">{formatDay(video.eventDate)}</span> : null}
                </div>
              </div>
              <div className="ml-auto flex">
                <FeaturedToggle item={video} />
                <Link href={`/admin/midia/videos/${video.id}`} className={ui.iconButton} aria-label={`Editar ${video.title}`}>
                  <Pencil aria-hidden className="size-4" />
                </Link>
                <DeleteMedia item={video} noun="vídeo" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function Media({ searchParams }: PageProps) {
  await connection();
  await requireUser();
  const { aba } = await searchParams;
  const tab: Tab = aba === "videos" ? "videos" : "fotos";

  return (
    <>
      <FilterTabs
        label="Tipo de mídia"
        current={tab}
        tabs={[
          { value: "fotos", label: "Fotos", href: "/admin/midia" },
          { value: "videos", label: "Vídeos", href: "/admin/midia?aba=videos" },
        ]}
      />
      {tab === "fotos" ? <Photos /> : <Videos />}
    </>
  );
}

export default function MediaPage(props: PageProps) {
  return (
    <>
      <PageHeader title="Fotos e vídeos" description="Galeria do site. A estrela coloca o item em destaque." />
      <Suspense fallback={<PageSkeleton />}>
        <Media {...props} />
      </Suspense>
    </>
  );
}
