import "server-only";

import { compare } from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";

// Hash de uma senha aleatória descartada. Comparar com ele quando o e-mail não existe
// mantém o tempo de resposta igual e não revela quais contas estão cadastradas.
const DUMMY_HASH = "$2b$12$YE.Qr..6x70K7FRyKsydguLEDc1Yy/GtXhcRPG9d.xCGXQNLz8mdu";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({ where: { email } });
        const passwordMatches = await compare(password, user?.passwordHash ?? DUMMY_HASH);

        if (!user || !user.active || !passwordMatches) return null;

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
});
