"use client";

import { checkUpload, type UploadKind } from "@/lib/uploads";

/**
 * Envia um arquivo direto do navegador para o Supabase Storage:
 * 1) o servidor confere sessão, tipo e tamanho e devolve uma URL assinada;
 * 2) o arquivo vai para essa URL, sem passar pelo servidor do site
 *    (evita o limite de 4,5 MB por requisição de hospedagens como a Vercel).
 * Depois, a Server Action confere o arquivo gravado antes de salvar no banco.
 */
export async function uploadToStorage(kind: UploadKind, file: File): Promise<string> {
  const problem = checkUpload(kind, file.type, file.size);
  if (problem) throw new Error(problem);

  const prepare = await fetch("/api/admin/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, contentType: file.type, size: file.size }),
  });
  const data: { path?: string; signedUrl?: string; error?: string } = await prepare
    .json()
    .catch(() => ({}));
  if (!prepare.ok || !data.path || !data.signedUrl) {
    throw new Error(data.error ?? "Não foi possível preparar o envio. Tente novamente.");
  }

  const body = new FormData();
  body.append("cacheControl", "3600");
  body.append("", file);

  const upload = await fetch(data.signedUrl, { method: "PUT", body });
  if (!upload.ok) throw new Error("O envio do arquivo falhou. Verifique a conexão e tente de novo.");

  return data.path;
}
