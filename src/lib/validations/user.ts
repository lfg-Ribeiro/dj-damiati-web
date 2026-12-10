import { z } from "zod";

import { ROLES } from "@/lib/labels";
import { emailField, requiredText } from "@/lib/validations/shared";

const password = z
  .string({ error: "Informe a senha." })
  .min(10, "Use ao menos 10 caracteres.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Use no máximo 72 caracteres.");

const passwordPair = z
  .object({ password, passwordConfirmation: z.string() })
  .refine((data) => data.password === data.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "As senhas não conferem.",
  });

export const createUserSchema = z
  .object({
    name: requiredText("o nome", 80),
    email: emailField,
    role: z.enum(ROLES, { error: "Escolha o tipo de acesso." }),
  })
  .and(passwordPair);

export const resetPasswordSchema = passwordPair;
