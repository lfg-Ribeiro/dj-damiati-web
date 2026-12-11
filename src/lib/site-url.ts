const LOCAL_HOST = /^(?:localhost|127\.0\.0\.1|\[::1\])$/i;

/**
 * Endereço público do site, usado em metadados, sitemap e JSON-LD.
 * Defina NEXT_PUBLIC_SITE_URL em produção (ex.: https://djdamiati.com.br).
 * Na Vercel, endereços de localhost são ignorados (ex.: AUTH_URL copiado do .env local).
 */
export function siteUrl(): string {
  const onVercel = Boolean(process.env.VERCEL);
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
    process.env.AUTH_URL,
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (onVercel && LOCAL_HOST.test(url.hostname)) continue;
      return url.origin;
    } catch {
      // valor inválido: tenta o próximo
    }
  }
  return "http://localhost:3000";
}
