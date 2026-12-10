/**
 * Cria ou ajusta o bucket do Storage com as regras do painel:
 * público para leitura, até 25 MB por arquivo, só JPG, PNG, WebP e PDF.
 *
 *   npx tsx --env-file=.env scripts/setup-storage.ts
 *
 * Pode rodar quantas vezes quiser.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_STORAGE_BUCKET;

if (!url || !serviceKey || !bucket) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e SUPABASE_STORAGE_BUCKET no .env.");
  process.exit(1);
}

const options = {
  public: true,
  fileSizeLimit: "25MB",
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
};

async function main() {
  const storage = createClient(url!, serviceKey!, { auth: { persistSession: false } }).storage;

  const { data: existing } = await storage.getBucket(bucket!);
  const { error } = existing
    ? await storage.updateBucket(bucket!, options)
    : await storage.createBucket(bucket!, options);

  if (error) throw new Error(error.message);
  console.log(`Bucket "${bucket}" ${existing ? "atualizado" : "criado"}: público, até 25 MB, JPG/PNG/WebP/PDF.`);
}

main().catch((error: unknown) => {
  console.error("Falha ao configurar o Storage:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
