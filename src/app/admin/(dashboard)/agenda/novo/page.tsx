import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { EventForm } from "@/components/admin/event-form";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { requireUser } from "@/lib/authorization";

import { saveEventAction } from "../actions";

export const metadata: Metadata = { title: "Novo show" };

async function NewEvent() {
  await connection();
  await requireUser();
  return <EventForm key={randomUUID()} action={saveEventAction.bind(null, null)} />;
}

export default function NewEventPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Novo show" description="Cadastre um show confirmado ou bloqueie uma data." />
      <Suspense fallback={<PageSkeleton />}>
        <NewEvent />
      </Suspense>
    </div>
  );
}
