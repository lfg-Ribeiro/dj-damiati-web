import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ error: "Informe seu e-mail." })
    .trim()
    .toLowerCase()
    .min(1, "Informe seu e-mail.")
    .pipe(z.email("Digite um e-mail válido.")),
  password: z
    .string({ error: "Informe sua senha." })
    .min(1, "Informe sua senha.")
    .max(72, "A senha tem no máximo 72 caracteres."),
});
