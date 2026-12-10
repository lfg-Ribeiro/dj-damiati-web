"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { signIn } from "@/lib/auth";
import { loginSchema } from "@/lib/validations/auth";

export type LoginState = {
  email?: string;
  message?: string;
  fieldErrors?: { email?: string[]; password?: string[] };
};

/** Aceita somente caminhos internos do painel, para impedir redirecionamento a outro site. */
function safeCallbackUrl(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "/admin";
  const base = "http://internal.invalid";
  try {
    const url = new URL(value, base);
    const insideAdmin = url.pathname === "/admin" || url.pathname.startsWith("/admin/");
    if (url.origin !== base || !insideAdmin || url.pathname === "/admin/login") return "/admin";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/admin";
  }
}

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";

  const parsed = loginSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) {
    return { email, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        email,
        message:
          error.type === "CredentialsSignin"
            ? "E-mail ou senha incorretos."
            : "Não foi possível entrar agora. Tente novamente em instantes.",
      };
    }
    // O redirecionamento de sucesso do Next.js também chega aqui e precisa seguir adiante.
    throw error;
  }

  return {};
}
