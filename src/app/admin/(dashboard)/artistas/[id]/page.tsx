import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { ArtistForm } from "@/components/admin/artist-form";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { saveArtistAction } from "../actions";

export const metadata: Metadata = { title: "Editar artista" };

type PageProps = { params: Promise<{ id: string }> };

async function EditArtist({ params }: PageProps) {
  await connection();
  await requireUser();
  const { id } = await params;
  const artist = await prisma.featuredArtist.findUnique({ where: { id } });
  if (!artist) notFound();

  return <ArtistForm key={randomUUID()} action={saveArtistAction.bind(null, artist.id)} artist={artist} />;
}

export default function EditArtistPage(props: PageProps) {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Editar artista" />
      <Suspense fallback={<PageSkeleton />}>
        <EditArtist {...props} />
      </Suspense>
    </div>
  );
}
