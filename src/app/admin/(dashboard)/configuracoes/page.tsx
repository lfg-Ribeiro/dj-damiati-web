import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { saveSettingsAction } from "./actions";

export const metadata: Metadata = { title: "Configurações" };

async function Settings() {
  await connection();
  await requireRole("ADMIN");
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return <SettingsForm action={saveSettingsAction} settings={settings} />;
}

export default function SettingsPage() {
  return (
    <div className="max-w-5xl">
      <PageHeader title="Configurações" description="Textos, contatos e links que aparecem em todo o site." />
      <Suspense fallback={<PageSkeleton />}>
        <Settings />
      </Suspense>
    </div>
  );
}
