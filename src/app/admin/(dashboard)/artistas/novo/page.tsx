import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ArtistForm } from "@/components/admin/artist-form";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { requireUser } from "@/lib/authorization";

import { saveArtistAction } from "../actions";

export const metadata: Metadata = { title: "Novo artista" };

async function NewArtist() {
  await connection();
  await requireUser();
  return <ArtistForm key={randomUUID()} action={saveArtistAction.bind(null, null)} />;
}

export default function NewArtistPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Novo artista" description="Entra no fim da esteira; depois é só ajustar a ordem na lista." />
      <Suspense fallback={<PageSkeleton />}>
        <NewArtist />
      </Suspense>
    </div>
  );
}
