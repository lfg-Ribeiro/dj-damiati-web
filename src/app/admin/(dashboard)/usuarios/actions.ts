"use server";

import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";

import type { ActionState } from "@/lib/action-state";
import { actionError, invalidFields, revalidateSite } from "@/lib/action-utils";
import { authorize } from "@/lib/authorization";
import { formValues } from "@/lib/form-data";
import { prisma } from "@/lib/prisma";
import { createUserSchema, resetPasswordSchema } from "@/lib/validations/user";

const BCRYPT_ROUNDS = 12;

export async function createUserAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await authorize("ADMIN");

    const parsed = createUserSchema.safeParse(formValues(formData));
    if (!parsed.success) return invalidFields(parsed.error);

    const { name, email, role, password } = parsed.data;
    await prisma.user.create({
      data: { name, email, role, passwordHash: await hash(password, BCRYPT_ROUNDS) },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { message: "Revise os campos destacados.", fieldErrors: { email: ["Já existe um usuário com este e-mail."] } };
    }
    return actionError(error);
  }

  revalidateSite();
  return { ok: true, message: "Usuário criado. Passe a senha para a pessoa por um canal seguro." };
}

export async function toggleUserActiveAction(id: string): Promise<ActionState> {
  try {
    const admin = await authorize("ADMIN");
    if (id === admin.id) return { message: "Você não pode desativar a própria conta." };

    const user = await prisma.user.findUnique({ where: { id }, select: { active: true } });
    if (!user) return { message: "Este usuário não existe mais. Atualize a página." };

    await prisma.user.update({ where: { id }, data: { active: !user.active } });
  } catch (error) {
    return actionError(error);
  }

  revalidateSite();
  return { ok: true };
}

export async function resetUserPasswordAction(
  id: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await authorize("ADMIN");

    const parsed = resetPasswordSchema.safeParse(formValues(formData));
    if (!parsed.success) return invalidFields(parsed.error);

    await prisma.user.update({
      where: { id },
      data: { passwordHash: await hash(parsed.data.password, BCRYPT_ROUNDS) },
    });
  } catch (error) {
    return actionError(error);
  }

  return { ok: true, message: "Senha redefinida." };
}
