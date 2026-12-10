import { AuthorizationError, authorize } from "@/lib/authorization";
import { buildObjectPath, createUploadUrl } from "@/lib/storage";
import { checkUpload } from "@/lib/uploads";
import { uploadRequestSchema } from "@/lib/validations/media";

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status });
}

/**
 * Prepara um upload: confere sessão (EDITOR ou ADMIN), tipo e tamanho declarados e devolve
 * uma URL assinada do Supabase Storage para o navegador enviar o arquivo. O caminho é gerado
 * aqui, nunca pelo cliente. O arquivo gravado é conferido de novo antes de ir para o banco.
 */
export async function POST(request: Request) {
  try {
    await authorize("EDITOR");
  } catch (error) {
    if (error instanceof AuthorizationError) return jsonError(error.message, error.status);
    throw error;
  }

  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return jsonError("Formato de requisição inválido.", 415);
  }

  const parsed = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Dados do arquivo inválidos.", 400);

  const { kind, contentType, size } = parsed.data;
  const problem = checkUpload(kind, contentType, size);
  if (problem) return jsonError(problem, 400);

  try {
    const path = buildObjectPath(kind, contentType);
    const signedUrl = await createUploadUrl(path);
    return Response.json({ path, signedUrl });
  } catch (error) {
    console.error(error);
    return jsonError("O armazenamento não respondeu. Tente novamente em instantes.", 502);
  }
}
