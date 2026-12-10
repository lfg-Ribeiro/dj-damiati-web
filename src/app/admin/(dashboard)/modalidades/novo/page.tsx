import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ServicePackageForm } from "@/components/admin/service-package-form";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { saveServicePackageAction } from "../actions";

export const metadata: Metadata = { title: "Nova modalidade" };

async function NewServicePackage() {
  await connection();
  await requireUser();
  const last = await prisma.servicePackage.aggregate({ _max: { displayOrder: true } });

  return (
    <ServicePackageForm
      key={randomUUID()}
      action={saveServicePackageAction.bind(null, null)}
      nextOrder={(last._max.displayOrder ?? 0) + 1}
    />
  );
}

export default function NewServicePackagePage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Nova modalidade" />
      <Suspense fallback={<PageSkeleton />}>
        <NewServicePackage />
      </Suspense>
    </div>
  );
}
