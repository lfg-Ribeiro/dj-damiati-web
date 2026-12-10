import "server-only";

import { createHash } from "node:crypto";

import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60 * 1000;
/** Falhas permitidas para o mesmo e-mail vindo do mesmo IP. */
const MAX_PER_EMAIL_AND_IP = 5;
/** Falhas permitidas por IP somando todos os e-mails, contra quem testa várias contas. */
const MAX_PER_IP = 20;

type RateLimitResult = { blocked: false } | { blocked: true; retryAfterMs: number };

function hashKey(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function keysFor(email: string, ip: string) {
  return {
    pair: hashKey(`login:${ip}:${email}`),
    ip: hashKey(`login-ip:${ip}`),
  };
}

/**
 * IP do cliente. Na Vercel e atrás de proxies confiáveis, o primeiro item de
 * x-forwarded-for é o IP real. Num servidor exposto direto, esse cabeçalho pode ser forjado.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

async function retryAfter(key: string, limit: number, since: Date, now: number) {
  const recent = await prisma.loginAttempt.findMany({
    where: { key, createdAt: { gt: since } },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { createdAt: true },
  });
  if (recent.length < limit) return 0;
  // O bloqueio acaba quando a mais antiga dessas tentativas sair da janela.
  return recent[limit - 1].createdAt.getTime() + WINDOW_MS - now;
}

export async function checkLoginRateLimit(email: string, ip: string): Promise<RateLimitResult> {
  const now = Date.now();
  const since = new Date(now - WINDOW_MS);
  const keys = keysFor(email, ip);

  const waits = await Promise.all([
    retryAfter(keys.pair, MAX_PER_EMAIL_AND_IP, since, now),
    retryAfter(keys.ip, MAX_PER_IP, since, now),
  ]);
  const retryAfterMs = Math.max(...waits);

  return retryAfterMs > 0 ? { blocked: true, retryAfterMs } : { blocked: false };
}

export async function recordFailedLogin(email: string, ip: string) {
  const keys = keysFor(email, ip);
  await prisma.$transaction([
    prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - WINDOW_MS) } } }),
    prisma.loginAttempt.createMany({ data: [{ key: keys.pair }, { key: keys.ip }] }),
  ]);
}

/** Após um login certo, zera as falhas daquele e-mail naquele IP. */
export async function clearLoginAttempts(email: string, ip: string) {
  await prisma.loginAttempt.deleteMany({ where: { key: keysFor(email, ip).pair } });
}
