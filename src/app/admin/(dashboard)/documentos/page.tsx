import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { DocumentUploader } from "@/components/admin/document-uploader";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { requireUser } from "@/lib/authorization";
import { formatMoment } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Press kit e rider" };

async function Documents() {
  await connection();
  await requireUser();

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
    select: { pressKitUrl: true, pressKitUpdatedAt: true, techRiderUrl: true, techRiderUpdatedAt: true },
  });

  if (!settings) {
    return (
      <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm text-red-200">
        As configurações do site ainda não existem. Rode <code>npx prisma db seed</code> e recarregue a página.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <DocumentUploader
        kind="pressKit"
        title="Press kit oficial"
        description="Apresentação para contratantes: bio, fotos, números e contatos."
        currentUrl={settings.pressKitUrl}
        updatedAt={settings.pressKitUpdatedAt ? formatMoment(settings.pressKitUpdatedAt) : null}
      />
      <DocumentUploader
        kind="techRider"
        title="Rider técnico e camarim"
        description="Equipamentos de cabine, som e necessidades de camarim."
        currentUrl={settings.techRiderUrl}
        updatedAt={settings.techRiderUpdatedAt ? formatMoment(settings.techRiderUpdatedAt) : null}
      />
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <>
      <PageHeader title="Press kit e rider" description="PDFs oficiais que os contratantes baixam pelo site." />
      <Suspense fallback={<PageSkeleton />}>
        <Documents />
      </Suspense>
    </>
  );
}
