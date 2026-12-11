import "server-only";

import { compare } from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import type { NextRequest } from "next/server";
import Credentials from "next-auth/providers/credentials";

import { authConfig, ignoreLocalAuthUrlOnVercel } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { checkLoginRateLimit, clearLoginAttempts, getClientIp, recordFailedLogin } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations/auth";

// Hash de uma senha aleatória descartada. Comparar com ele quando o e-mail não existe
// mantém o tempo de resposta igual e não revela quais contas estão cadastradas.
const DUMMY_HASH = "$2b$12$YE.Qr..6x70K7FRyKsydguLEDc1Yy/GtXhcRPG9d.xCGXQNLz8mdu";

/**
 * Tentativas demais. O código segue até a loginAction com os minutos de espera.
 * Fica dentro do authorize para valer também em quem chama /api/auth direto, sem passar pelo formulário.
 */
class LoginRateLimitedError extends CredentialsSignin {
  constructor(retryAfterMs: number) {
    super();
    this.code = `rate_limited:${Math.ceil(retryAfterMs / 60_000)}`;
  }
}

const nextAuth = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const ip = getClientIp(request.headers);

        const limit = await checkLoginRateLimit(email, ip);
        if (limit.blocked) throw new LoginRateLimitedError(limit.retryAfterMs);

        const user = await prisma.user.findUnique({ where: { email } });
        const passwordMatches = await compare(password, user?.passwordHash ?? DUMMY_HASH);

        if (!user || !user.active || !passwordMatches) {
          await recordFailedLogin(email, ip);
          return null;
        }

        await clearLoginAttempts(email, ip);

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
});

type RouteHandler = (request: NextRequest) => Promise<Response>;
const withAuthUrlCheck =
  (handler: RouteHandler): RouteHandler =>
  (request) => {
    ignoreLocalAuthUrlOnVercel();
    return handler(request);
  };

// Mesmas funções do Auth.js, com a checagem de AUTH_URL antes de cada chamada.
export const handlers = {
  GET: withAuthUrlCheck(nextAuth.handlers.GET),
  POST: withAuthUrlCheck(nextAuth.handlers.POST),
};

export const auth = ((...args: Parameters<typeof nextAuth.auth>) => {
  ignoreLocalAuthUrlOnVercel();
  return nextAuth.auth(...args);
}) as typeof nextAuth.auth;

export const signIn: typeof nextAuth.signIn = (...args) => {
  ignoreLocalAuthUrlOnVercel();
  return nextAuth.signIn(...args);
};

export const signOut: typeof nextAuth.signOut = (...args) => {
  ignoreLocalAuthUrlOnVercel();
  return nextAuth.signOut(...args);
};
