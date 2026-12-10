"use server";

import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { actionError, invalidFields, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { formValues } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { eventSchema } from "@/lib/validations/event";

/** Cria (id = null) ou edita um evento. */
export async function saveEventAction(
  id: string | null,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await authorize("EDITOR");

    const parsed = eventSchema.safeParse(formValues(formData));
    if (!parsed.success) return invalidFields(parsed.error);

    if (id) {
      await prisma.event.update({ where: { id }, data: parsed.data });
    } else {
      await prisma.event.create({ data: parsed.data });
    }
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  redirect("/admin/agenda");
}

export async function deleteEventAction(id: string): Promise<ActionState> {
  try {
    await authorize("EDITOR");
    await prisma.event.delete({ where: { id } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}
