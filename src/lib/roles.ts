import type { Role } from "@prisma/client";

const roleRank: Record<Role, number> = {
  EDITOR: 1,
  ADMIN: 2,
};

/** ADMIN pode tudo o que EDITOR pode. */
export function hasRole(role: Role, minimum: Role): boolean {
  return roleRank[role] >= roleRank[minimum];
}
