import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { VideoForm } from "@/components/admin/video-form";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { saveVideoAction } from "../../actions";

export const metadata: Metadata = { title: "Editar vídeo" };

type PageProps = { params: Promise<{ id: string }> };

async function EditVideo({ params }: PageProps) {
  await connection();
  await requireUser();
  const { id } = await params;
  const video = await prisma.mediaItem.findUnique({ where: { id } });
  if (!video || video.type !== "VIDEO") notFound();

  return <VideoForm key={randomUUID()} action={saveVideoAction.bind(null, video.id)} video={video} />;
}

export default function EditVideoPage(props: PageProps) {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Editar vídeo" />
      <Suspense fallback={<PageSkeleton />}>
        <EditVideo {...props} />
      </Suspense>
    </div>
  );
}
