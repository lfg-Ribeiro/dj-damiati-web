"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";

const CLICKS = 5;
const WINDOW_MS = 3000;

/**
 * Logotipo com atalho discreto para o painel: 5 cliques ou toques em menos de 3 segundos
 * levam a /admin. Não é uma proteção — o painel continua exigindo login.
 */
export function SecretAdminLogo({ name, className = "" }: { name: string; className?: string }) {
  const router = useRouter();
  const clicks = useRef<number[]>([]);

  function onClick() {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((time) => now - time < WINDOW_MS), now];
    if (clicks.current.length >= CLICKS) {
      clicks.current = [];
      router.push("/admin");
    }
  }

  return (
    <span onClick={onClick} className={`cursor-default font-display font-extrabold tracking-tight whitespace-nowrap uppercase select-none ${className}`}>
      {name}
      <span className="text-brand">.</span>
    </span>
  );
}
