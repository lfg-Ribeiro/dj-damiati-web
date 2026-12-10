"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { actionError, invalidFields, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { formValues } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { firstFreeSlug, slugify } from "@/lib/slug";
import { servicePackageSchema } from "@/lib/validations/service-package";

async function createWithUniqueSlug(data: Omit<Prisma.ServicePackageCreateInput, "slug">) {
  const base = slugify(data.title);
  // Duas criações simultâneas podem escolher o mesmo slug; nesse caso tenta de novo.
  for (let attempt = 0; attempt < 3; attempt++) {
    const taken = await prisma.servicePackage.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    const slug = firstFreeSlug(base, taken.map((item) => item.slug));
    try {
      return await prisma.servicePackage.create({ data: { ...data, slug } });
    } catch (error) {
      const slugTaken = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
      if (!slugTaken || attempt === 2) throw error;
    }
  }
}

/**
 * Cria (id = null) ou edita uma modalidade. O slug é gerado na criação e não muda depois,
 * para não quebrar links já compartilhados.
 */
export async function saveServicePackageAction(
  id: string | null,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const parsed = servicePackageSchema.safeParse(formValues(formData, ["musicalStyles"]));
    if (!parsed.success) return invalidFields(parsed.error);

    if (id) {
      await prisma.servicePackage.update({ where: { id }, data: parsed.data });
    } else {
      await createWithUniqueSlug(parsed.data);
    }
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  redirect("/admin/modalidades");
}

export async function toggleServicePackageAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");
    const current = await prisma.servicePackage.findUnique({ where: { id }, select: { active: true } });
    if (!current) return { message: "Esta modalidade não existe mais. Atualize a página." };
    await prisma.servicePackage.update({ where: { id }, data: { active: !current.active } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}

export async function deleteServicePackageAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");
    await prisma.servicePackage.delete({ where: { id } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}
