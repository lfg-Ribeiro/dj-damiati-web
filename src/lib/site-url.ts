/**
 * Endereço público do site, usado em metadados, sitemap e JSON-LD.
 * Defina NEXT_PUBLIC_SITE_URL em produção (ex.: https://djdamiati.com.br).
 */
export function siteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
    process.env.AUTH_URL,
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate).origin;
    } catch {
      // valor inválido: tenta o próximo
    }
  }
  return "http://localhost:3000";
}
