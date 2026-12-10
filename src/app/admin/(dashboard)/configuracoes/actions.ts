"use server";

import type { ActionState } from "@/lib/action-state";
import { actionError, invalidFields, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { formValues } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { settingsSchema } from "@/lib/validations/settings";

export async function saveSettingsAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await authorize("ADMIN");

    const parsed = settingsSchema.safeParse(formValues(formData, ["featuredArtists"]));
    if (!parsed.success) return invalidFields(parsed.error);

    await prisma.siteSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...parsed.data },
      update: parsed.data,
    });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true, message: "Configurações salvas." };
}
