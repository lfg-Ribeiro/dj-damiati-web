import type { NextAuthConfig } from "next-auth";

const LOCAL_URL = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i;

/**
 * Na Vercel o Auth.js descobre o domínio pela própria requisição (x-forwarded-host). Se um
 * AUTH_URL de localhost (copiado do .env de desenvolvimento) for parar nas variáveis da Vercel,
 * todo redirecionamento do login iria para http://localhost:3000. Esta função descarta esse valor.
 * Fora da Vercel não faz nada. Chame antes de cada uso do Auth.js: o Next.js pode restaurar o
 * process.env ao carregar uma rota, então limpar uma única vez não basta.
 */
export function ignoreLocalAuthUrlOnVercel() {
  if (!process.env.VERCEL) return;
  for (const key of ["AUTH_URL", "NEXTAUTH_URL"] as const) {
    if (LOCAL_URL.test(process.env[key] ?? "")) delete process.env[key];
  }
}

ignoreLocalAuthUrlOnVercel();

export const authConfig = {
  // Usa o host da requisição (x-forwarded-host na Vercel) quando AUTH_URL não está definido.
  trustHost: true,
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
