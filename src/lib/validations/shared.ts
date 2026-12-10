import { z } from "zod";

import { dateFromISO } from "@/lib/dates";

export function requiredText(what: string, max: number) {
  return z
    .string({ error: `Informe ${what}.` })
    .trim()
    .min(1, `Informe ${what}.`)
    .max(max, `Use no máximo ${max} caracteres.`);
}

/** Texto opcional: vazio vira null. */
export function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Use no máximo ${max} caracteres.`)
    .nullish()
    .transform((value) => value || null);
}

/** Só http(s): impede links como javascript: em páginas públicas. */
export const httpUrl = z.url({
  protocol: /^https?$/,
  hostname: z.regexes.domain,
  error: "Use um link completo, começando com https://.",
});

export const optionalUrl = z
  .string()
  .trim()
  .max(500, "Use no máximo 500 caracteres.")
  .nullish()
  .transform((value) => value || null)
  .pipe(httpUrl.nullable());

export const isoDate = z
  .string({ error: "Informe a data." })
  .trim()
  .min(1, "Informe a data.")
  .transform((value, ctx) => {
    const date = dateFromISO(value);
    if (!date) {
      ctx.addIssue({ code: "custom", message: "Informe uma data válida." });
      return z.NEVER;
    }
    return date;
  });

export const optionalIsoDate = z
  .string()
  .trim()
  .nullish()
  .transform((value, ctx) => {
    if (!value) return null;
    const date = dateFromISO(value);
    if (!date) {
      ctx.addIssue({ code: "custom", message: "Informe uma data válida." });
      return z.NEVER;
    }
    return date;
  });

/** Checkbox de formulário ("on") ou booleano vindo de chamada direta. */
export const checkbox = z
  .unknown()
  .optional()
  .transform((value) => value === "on" || value === true);

/** Lista de tags: remove vazios e repetidos (sem diferenciar maiúsculas). */
export function tagList(what: string, maxItems: number, maxLength: number) {
  return z
    .array(z.string().trim().max(maxLength, `Cada item pode ter até ${maxLength} caracteres.`))
    .transform((items) => {
      const seen = new Set<string>();
      return items.filter((item) => {
        const key = item.toLocaleLowerCase("pt-BR");
        if (!item || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    })
    .pipe(z.array(z.string()).max(maxItems, `Adicione no máximo ${maxItems} ${what}.`));
}

export const emailField = z
  .string({ error: "Informe o e-mail." })
  .trim()
  .toLowerCase()
  .min(1, "Informe o e-mail.")
  .pipe(z.email("Digite um e-mail válido."));

export const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .nullish()
  .transform((value) => value || null)
  .pipe(z.email("Digite um e-mail válido.").nullable());
