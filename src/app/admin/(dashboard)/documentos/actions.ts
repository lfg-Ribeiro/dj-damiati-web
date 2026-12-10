"use server";

import type { z } from "zod";

import type { ActionState } from "@/lib/action-state";
import { actionError, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { pathFromPublicUrl, removeObject, verifyUploadedObject } from "@/lib/storage";
import { documentSchema } from "@/lib/validations/media";

/** Publica o PDF recém-enviado e apaga o anterior do Storage. */
export async function saveDocumentAction(input: z.input<typeof documentSchema>): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const parsed = documentSchema.safeParse(input);
    if (!parsed.success) return { message: "Envio inválido. Tente novamente." };
    const { kind, path } = parsed.data;

    const verified = await verifyUploadedObject(kind, path);
    if (!verified.ok) return { message: verified.message };

    const current = await prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { pressKitUrl: true, techRiderUrl: true },
    });
    if (!current) {
      await removeObject(path);
      return { message: "As configurações do site ainda não existem. Rode o seed antes de enviar documentos." };
    }

    const now = new Date();
    const previousUrl = kind === "pressKit" ? current.pressKitUrl : current.techRiderUrl;
    await prisma.siteSettings.update({
      where: { id: "default" },
      data:
        kind === "pressKit"
          ? { pressKitUrl: verified.publicUrl, pressKitUpdatedAt: now }
          : { techRiderUrl: verified.publicUrl, techRiderUpdatedAt: now },
    });

    // O banco já aponta para o novo arquivo; se apagar o antigo falhar, só fica registrado no log.
    const previousPath = previousUrl ? pathFromPublicUrl(previousUrl) : null;
    if (previousPath && previousPath !== path) await removeObject(previousPath);
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true, message: "Documento atualizado." };
}
