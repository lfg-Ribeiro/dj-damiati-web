import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function requireEnv(
  name: "NEXT_PUBLIC_SUPABASE_URL" | "SUPABASE_SERVICE_ROLE_KEY" | "SUPABASE_STORAGE_BUCKET",
): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente ausente: ${name}`);
  }
  return value;
}

let client: SupabaseClient | undefined;

/**
 * Cliente administrativo do Supabase. A service role ignora o RLS, então use
 * apenas no servidor e sempre depois de `authorize()`.
 */
export function getSupabaseAdmin(): SupabaseClient {
  client ??= createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return client;
}

/** Bucket de mídias do site (fotos, vídeos, press kit e rider). */
export function getMediaBucket() {
  return getSupabaseAdmin().storage.from(requireEnv("SUPABASE_STORAGE_BUCKET"));
}
