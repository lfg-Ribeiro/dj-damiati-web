import "server-only";

import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasRole } from "@/lib/roles";

export class AuthorizationError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403,
  ) {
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

/** Para páginas restritas: quem não tem a role mínima volta para a visão geral. */
export async function requireRole(minimum: Role) {
  const user = await requireUser();
  if (!hasRole(user.role, minimum)) redirect("/admin");
  return user;
}

/**
 * Para Server Actions e Route Handlers: chame antes de qualquer leitura sensível ou mutação.
 * A role é mínima: `authorize("EDITOR")` aceita EDITOR e ADMIN; `authorize("ADMIN")`, só ADMIN.
 */
export async function authorize(minimum: Role) {
  const user = await getCurrentUser();
  if (!user) throw new AuthorizationError("Sessão expirada. Entre novamente.", 401);
  if (!hasRole(user.role, minimum)) {
    throw new AuthorizationError("Você não tem permissão para esta ação.", 403);
  }
  return user;
}
