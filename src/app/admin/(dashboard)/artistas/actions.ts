"use server";

import { redirect } from "next/navigation";
import type { z } from "zod";

import type { ActionState } from "@/lib/action-state";
import { actionError, invalidFields, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { isPathForKind, pathFromPublicUrl, removeObject, verifyUploadedObject } from "@/lib/storage";
import { artistSchema } from "@/lib/validations/artist";

type ArtistInput = z.input<typeof artistSchema>;

async function removeLogo(url: string | null | undefined) {
  const path = url ? pathFromPublicUrl(url) : null;
  return path ? removeObject(path) : true;
}

/** Lê os artistas na ordem atual, para reordenar sem empates. */
function orderedArtists() {
  return prisma.featuredArtist.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
}

/**
 * Cria (id = null) ou edita um artista. O logotipo, se houver, já foi enviado pelo navegador
 * direto ao Storage; aqui ele é conferido antes de ir para o banco, e o anterior é apagado.
 */
export async function saveArtistAction(id: string | null, input: ArtistInput): Promise<ActionState> {
  const uploadedPath = typeof input?.logoPath === "string" && isPathForKind("artistLogo", input.logoPath) ? input.logoPath : null;

  try {
    await authorize("EDITOR");

    const parsed = artistSchema.safeParse(input);
    if (!parsed.success) {
      if (uploadedPath) await removeObject(uploadedPath);
      return invalidFields(parsed.error);
    }
    const { name, active, logoPath, removeLogo: dropLogo } = parsed.data;

    let logoUrl: string | null | undefined;
    if (logoPath) {
      const verified = await verifyUploadedObject("artistLogo", logoPath);
      if (!verified.ok) return { message: verified.message, fieldErrors: { logo: [verified.message] } };
      logoUrl = verified.publicUrl;
    } else if (dropLogo) {
      logoUrl = null;
    }

    if (id) {
      const current = await prisma.featuredArtist.findUnique({ where: { id }, select: { logoUrl: true } });
      if (!current) {
        if (logoUrl) await removeLogo(logoUrl);
        return { message: "Este artista não existe mais. Atualize a página." };
      }
      await prisma.featuredArtist.update({
        where: { id },
        data: { name, active, ...(logoUrl !== undefined ? { logoUrl } : {}) },
      });
      // Banco já atualizado: apagar o logotipo antigo é só limpeza.
      if (logoUrl !== undefined && current.logoUrl && current.logoUrl !== logoUrl) await removeLogo(current.logoUrl);
    } else {
      const last = await prisma.featuredArtist.aggregate({ _max: { displayOrder: true } });
      await prisma.featuredArtist.create({
        data: { name, active, logoUrl: logoUrl ?? null, displayOrder: (last._max.displayOrder ?? 0) + 1 },
      });
    }
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  redirect("/admin/artistas");
}

/** Sobe (-1) ou desce (+1) uma posição. Renumera tudo como 1, 2, 3… para não haver empates. */
export async function moveArtistAction(id: string, direction: -1 | 1): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const artists = await orderedArtists();
    const from = artists.findIndex((artist) => artist.id === id);
    const to = from + direction;
    if (from < 0) return { message: "Este artista não existe mais. Atualize a página." };
    if (to < 0 || to >= artists.length) return { ok: true };

    [artists[from], artists[to]] = [artists[to], artists[from]];
    await prisma.$transaction(
      artists.map((artist, index) =>
        prisma.featuredArtist.update({ where: { id: artist.id }, data: { displayOrder: index + 1 } }),
      ),
    );
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}

export async function toggleArtistAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");
    const artist = await prisma.featuredArtist.findUnique({ where: { id }, select: { active: true } });
    if (!artist) return { message: "Este artista não existe mais. Atualize a página." };
    await prisma.featuredArtist.update({ where: { id }, data: { active: !artist.active } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}

/** Exclui o artista e o logotipo dele no Storage. */
export async function deleteArtistAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const artist = await prisma.featuredArtist.findUnique({ where: { id }, select: { logoUrl: true } });
    if (!artist) return { ok: true };

    // Se o arquivo não puder ser apagado, o registro fica, para não deixar arquivo órfão.
    if (!(await removeLogo(artist.logoUrl))) {
      return { message: "Não foi possível apagar o logotipo no armazenamento. Tente novamente." };
    }
    await prisma.featuredArtist.delete({ where: { id } });

    const remaining = await orderedArtists();
    await prisma.$transaction(
      remaining.map((item, index) => prisma.featuredArtist.update({ where: { id: item.id }, data: { displayOrder: index + 1 } })),
    );
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}
