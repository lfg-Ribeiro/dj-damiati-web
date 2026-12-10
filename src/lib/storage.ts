import "server-only";

import { randomUUID } from "node:crypto";

import { getMediaBucket } from "@/lib/supabase";
import { checkUpload, UPLOAD_KINDS, type UploadKind } from "@/lib/uploads";

/** Assinatura dos primeiros bytes de cada tipo aceito. O MIME declarado pelo navegador não basta. */
const SIGNATURES: Record<string, (bytes: Uint8Array) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x),
  "image/webp": (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP",
  "application/pdf": (b) => ascii(b, 0, 5) === "%PDF-",
};

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.slice(start, end));
}

export function buildObjectPath(kind: UploadKind, contentType: string): string {
  const { folder, prefix, mimeTypes } = UPLOAD_KINDS[kind];
  return `${folder}/${prefix}-${randomUUID()}.${mimeTypes[contentType]}`;
}

/** Só aceita caminhos no formato que o próprio servidor gera para aquele tipo. */
export function isPathForKind(kind: UploadKind, path: string): boolean {
  const { folder, prefix, mimeTypes } = UPLOAD_KINDS[kind];
  const extensions = Object.values(mimeTypes).join("|");
  return new RegExp(`^${folder}/${prefix}-[0-9a-f-]{36}\\.(?:${extensions})$`).test(path);
}

export function publicUrlFor(path: string): string {
  return getMediaBucket().getPublicUrl(path).data.publicUrl;
}

/** Caminho no bucket a partir da URL pública, ou null se a URL não for deste bucket. */
export function pathFromPublicUrl(url: string): string | null {
  const prefix = publicUrlFor("");
  return url.startsWith(prefix) ? decodeURI(url.slice(prefix.length)) : null;
}

/** URL assinada para o navegador enviar o arquivo direto ao Supabase (válida por 2 horas). */
export async function createUploadUrl(path: string): Promise<string> {
  const { data, error } = await getMediaBucket().createSignedUploadUrl(path);
  if (error || !data) throw new Error(`Falha ao gerar URL de upload: ${error?.message}`);
  return data.signedUrl;
}

export async function removeObject(path: string): Promise<boolean> {
  const { error } = await getMediaBucket().remove([path]);
  if (error) console.error(`Falha ao remover ${path} do Storage:`, error.message);
  return !error;
}

/**
 * Primeiros bytes do arquivo. Com Range, o Storage devolve só esse trecho; se o servidor
 * ignorar o Range, o arquivo inteiro (até 25 MB) é baixado e cortado aqui.
 * Não cancele o corpo pela metade: o fetch do Next.js duplica o stream e o cancelamento trava.
 */
async function readFirstBytes(url: string, count: number): Promise<Uint8Array> {
  const response = await fetch(url, { headers: { Range: `bytes=0-${count - 1}` }, cache: "no-store" });
  if (!response.ok) throw new Error(`Leitura do arquivo falhou: HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer()).subarray(0, count);
}

type VerifyResult = { ok: true; publicUrl: string } | { ok: false; message: string };

/**
 * Confere o arquivo que o navegador acabou de enviar: tamanho e tipo gravados no Storage
 * e os primeiros bytes do conteúdo. Se algo não bater, o arquivo é apagado.
 */
export async function verifyUploadedObject(kind: UploadKind, path: string): Promise<VerifyResult> {
  if (!isPathForKind(kind, path)) {
    return { ok: false, message: "Arquivo inválido. Envie novamente." };
  }

  const { data: info, error } = await getMediaBucket().info(path);
  if (error || !info) {
    return { ok: false, message: "O arquivo não chegou ao armazenamento. Envie novamente." };
  }

  const contentType = (info.contentType ?? "").split(";")[0].trim().toLowerCase();
  let problem = checkUpload(kind, contentType, info.size ?? 0);

  if (!problem) {
    const url = publicUrlFor(path);
    const bytes = await readFirstBytes(url, 12);
    if (!SIGNATURES[contentType]?.(bytes)) {
      problem = "O conteúdo do arquivo não corresponde ao tipo dele. Envie o arquivo original.";
    }
  }

  if (problem) {
    await removeObject(path);
    return { ok: false, message: problem };
  }

  return { ok: true, publicUrl: publicUrlFor(path) };
}
