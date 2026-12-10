import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ServicePackageForm } from "@/components/admin/service-package-form";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { saveServicePackageAction } from "../actions";

export const metadata: Metadata = { title: "Editar modalidade" };

type PageProps = { params: Promise<{ id: string }> };

async function EditServicePackage({ params }: PageProps) {
  await connection();
  await requireUser();
  const { id } = await params;
  const servicePackage = await prisma.servicePackage.findUnique({ where: { id } });
  if (!servicePackage) notFound();

  return (
    <ServicePackageForm
      key={randomUUID()}
      action={saveServicePackageAction.bind(null, servicePackage.id)}
      servicePackage={servicePackage}
    />
  );
}

export default function EditServicePackagePage(props: PageProps) {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Editar modalidade" />
      <Suspense fallback={<PageSkeleton />}>
        <EditServicePackage {...props} />
      </Suspense>
    </div>
  );
}
