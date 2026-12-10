import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { EventForm } from "@/components/admin/event-form";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { saveEventAction } from "../actions";

export const metadata: Metadata = { title: "Editar show" };

type PageProps = { params: Promise<{ id: string }> };

async function EditEvent({ params }: PageProps) {
  await connection();
  await requireUser();
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) notFound();

  return <EventForm key={randomUUID()} action={saveEventAction.bind(null, event.id)} event={event} />;
}

export default function EditEventPage(props: PageProps) {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Editar show" />
      <Suspense fallback={<PageSkeleton />}>
        <EditEvent {...props} />
      </Suspense>
    </div>
  );
}
