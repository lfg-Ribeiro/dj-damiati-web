"use server";

import { redirect } from "next/navigation";
import type { z } from "zod";

import type { ActionState } from "@/lib/action-state";
import { actionError, invalidFields, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { formValues } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { isPathForKind, pathFromPublicUrl, removeObject, verifyUploadedObject } from "@/lib/storage";
import { photoSchema, videoSchema } from "@/lib/validations/media";

/** Registra uma foto que o navegador acabou de enviar ao Storage (ver upload-file.ts). */
export async function createPhotoAction(input: z.input<typeof photoSchema>): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const parsed = photoSchema.safeParse(input);
    if (!parsed.success) {
      if (typeof input?.path === "string" && isPathForKind("photo", input.path)) await removeObject(input.path);
      return invalidFields(parsed.error);
    }

    const { path, ...data } = parsed.data;
    const verified = await verifyUploadedObject("photo", path);
    if (!verified.ok) return { message: verified.message };

    await prisma.mediaItem.create({ data: { ...data, type: "PHOTO", url: verified.publicUrl } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}

/** Cria (id = null) ou edita um vídeo do YouTube ou do Vimeo. */
export async function saveVideoAction(
  id: string | null,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const parsed = videoSchema.safeParse(formValues(formData));
    if (!parsed.success) return invalidFields(parsed.error);

    const { url: video, ...rest } = parsed.data;
    const data = { ...rest, url: video.url, thumbnailUrl: video.thumbnailUrl };

    if (id) {
      await prisma.mediaItem.update({ where: { id, type: "VIDEO" }, data });
    } else {
      await prisma.mediaItem.create({ data: { ...data, type: "VIDEO" } });
    }
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  if (id) redirect("/admin/midia?aba=videos");
  return { ok: true, message: "Vídeo adicionado." };
}

export async function toggleMediaFeaturedAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");
    const item = await prisma.mediaItem.findUnique({ where: { id }, select: { featured: true } });
    if (!item) return { message: "Este item não existe mais. Atualize a página." };
    await prisma.mediaItem.update({ where: { id }, data: { featured: !item.featured } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}

/** Exclui o registro e, se for foto enviada ao Storage, o arquivo também. */
export async function deleteMediaItemAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const item = await prisma.mediaItem.findUnique({ where: { id } });
    if (!item) return { ok: true };

    if (item.type === "PHOTO") {
      const path = pathFromPublicUrl(item.url);
      // Se o arquivo não puder ser apagado, o registro fica, para não deixar arquivo órfão.
      if (path && !(await removeObject(path))) {
        return { message: "Não foi possível apagar o arquivo no armazenamento. Tente novamente." };
      }
    }

    await prisma.mediaItem.delete({ where: { id } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}
