import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoginForm } from "@/components/admin/login-form";
import { siteConfig } from "@/config/site";
import { getCurrentUser } from "@/lib/authorization";

export const metadata: Metadata = {
  title: `Entrar | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
};

async function LoginGate({ searchParams }: LoginPageProps) {
  await connection();
  if (await getCurrentUser()) redirect("/admin");

  const { callbackUrl } = await searchParams;

  return <LoginForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : undefined} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[#09090B] px-5 py-12 font-sans text-zinc-100 scheme-dark">
      <div className="w-full max-w-sm">
        <header className="mb-10">
          <p className="text-5xl leading-none font-black tracking-tighter uppercase">
            {siteConfig.brandName}
          </p>
          <div aria-hidden className="mt-5 h-1 w-14 bg-orange-500" />
          <h1 className="mt-5 text-base text-zinc-400">Entre para gerenciar o site.</h1>
        </header>

        {/* O espaço reservado evita que a página pule quando o formulário aparece. */}
        <Suspense fallback={<div className="h-60" />}>
          <LoginGate searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
