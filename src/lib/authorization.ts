import "server-only";

import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}

/**
 * Usuário logado, conferido no banco a cada requisição. O JWT sozinho continuaria
 * valendo depois de desativar a conta ou trocar a role; esta consulta evita isso.
 */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, active: true },
  });

  return user?.active ? user : null;
});

/** Para páginas: redireciona ao login quando não há usuário ativo. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

/**
 * Para Server Actions: chame na primeira linha, antes de qualquer mutação.
 *
 *   await authorize("ADMIN");            // somente ADMIN
 *   await authorize("ADMIN", "EDITOR");  // ambos
 */
export async function authorize(...roles: [Role, ...Role[]]) {
  const user = await getCurrentUser();
  if (!user) throw new AuthorizationError("Sessão expirada. Entre novamente.");
  if (!roles.includes(user.role)) {
    throw new AuthorizationError("Você não tem permissão para esta ação.");
  }
  return user;
}
