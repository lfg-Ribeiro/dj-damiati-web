import { Power, PowerOff } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { ActionButton } from "@/components/admin/action-button";
import { Badge, RoleBadge } from "@/components/admin/badges";
import { PageHeader } from "@/components/admin/page-header";
import { PageSkeleton } from "@/components/admin/page-skeleton";
import { ui } from "@/components/admin/styles";
import { CreateUserForm, ResetPasswordForm } from "@/components/admin/user-forms";
import { requireRole } from "@/lib/authorization";
import { formatMoment } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

import { createUserAction, resetUserPasswordAction, toggleUserActiveAction } from "./actions";

export const metadata: Metadata = { title: "Usuários" };

async function Users() {
  await connection();
  const currentUser = await requireRole("ADMIN");

  const users = await prisma.user.findMany({
    orderBy: [{ active: "desc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
  });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className={`${ui.card} divide-y divide-white/10`}>
        {users.map((user) => {
          const isSelf = user.id === currentUser.id;
          return (
            <li key={user.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
              <div className={`min-w-0 flex-1 basis-56 ${user.active ? "" : "opacity-60"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{user.name}</p>
                  <RoleBadge role={user.role} />
                  {isSelf ? <Badge tone="orange">Você</Badge> : null}
                  {user.active ? null : <Badge tone="red">Desativado</Badge>}
                </div>
                <p className="mt-0.5 truncate text-sm text-zinc-400">{user.email}</p>
                <p className="mt-0.5 text-xs text-zinc-600">Desde {formatMoment(user.createdAt)}</p>
              </div>
              <div className="ml-auto flex items-start gap-1">
                <ResetPasswordForm action={resetUserPasswordAction.bind(null, user.id)} userId={user.id} userName={user.name} />
                {isSelf ? null : (
                  <ActionButton
                    action={toggleUserActiveAction.bind(null, user.id)}
                    className={user.active ? ui.buttonGhostDanger : ui.buttonGhost}
                    label={user.active ? `Desativar ${user.name}` : `Reativar ${user.name}`}
                  >
                    {user.active ? <PowerOff aria-hidden className="size-4" /> : <Power aria-hidden className="size-4" />}
                    {user.active ? "Desativar" : "Reativar"}
                  </ActionButton>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <CreateUserForm action={createUserAction} />
    </div>
  );
}

export default function UsersPage() {
  return (
    <>
      <PageHeader
        title="Usuários"
        description="Quem acessa o painel. Contas desativadas não conseguem entrar e perdem o acesso na hora."
      />
      <Suspense fallback={<PageSkeleton />}>
        <Users />
      </Suspense>
    </>
  );
}
