import "server-only";

import { Prisma } from "@prisma/client";
import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

import type { ActionState } from "@/lib/action-state";
import { AuthorizationError } from "@/lib/authorization";
import { PUBLIC_SITE_TAG } from "@/lib/cache-tags";

export function invalidFields(error: z.ZodError): ActionState {
  return {
    message: "Revise os campos destacados.",
    fieldErrors: z.flattenError(error).fieldErrors as ActionState["fieldErrors"],
  };
}

/**
 * Converte erros esperados em mensagem para o formulário. Redirecionamentos do Next.js
 * seguem adiante; erros inesperados são registrados no log sem expor detalhes.
 */
export function actionError(error: unknown): ActionState {
  unstable_rethrow(error);

  if (error instanceof AuthorizationError) return { message: error.message };

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return { message: "Já existe um registro com esses dados." };
    if (error.code === "P2025") return { message: "Este registro não existe mais. Atualize a página." };
  }

  console.error(error);
  return { message: "Algo deu errado. Tente novamente em instantes." };
}

/** Atualiza o site público e todas as páginas do painel depois de uma alteração. */
export function revalidateSite() {
  // Expira na hora os dados em cache da landing page (ver getPublicSiteData).
  updateTag(PUBLIC_SITE_TAG);
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}
