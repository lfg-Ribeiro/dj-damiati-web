import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { siteConfig } from "@/config/site";
import { requireUser } from "@/lib/authorization";

export const metadata: Metadata = {
  title: { template: `%s | ${siteConfig.brandName}`, default: `Painel | ${siteConfig.brandName}` },
  robots: { index: false, follow: false },
};

async function Shell({ children }: { children: ReactNode }) {
  await connection();
  const user = await requireUser();

  return (
    <AdminShell brandName={siteConfig.brandName} user={{ name: user.name, email: user.email, role: user.role }}>
      {children}
    </AdminShell>
  );
}

/** Layout das páginas autenticadas. /admin/login fica fora deste grupo e não recebe a sidebar. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh w-full bg-[#09090B] font-sans text-zinc-100 scheme-dark">
      <Suspense fallback={<div className="min-h-dvh lg:border-l-[16rem] lg:border-[#121216]" />}>
        <Shell>{children}</Shell>
      </Suspense>
    </div>
  );
}
