import { ArrowUpRight, Mail, MapPin } from "lucide-react";

import { SecretAdminLogo } from "@/components/site/secret-admin-logo";
import type { NavLink } from "@/components/site/site-header";
import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";
import { DEVELOPER_CREDIT } from "@/config/site";
import type { PublicSettings } from "@/lib/public-data";

/** Só aceita links completos (http/https/mailto). Vazio, "#" ou inválido → crédito sem link. */
function creditHref(url: string): string | null {
  const value = url.trim();
  if (!value || value === "#") return null;
  try {
    const parsed = new URL(value);
    return ["https:", "http:", "mailto:"].includes(parsed.protocol) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function DeveloperCredit() {
  const href = creditHref(DEVELOPER_CREDIT.url);
  const external = href?.startsWith("http");

  return (
    <p className="whitespace-nowrap">
      Desenvolvido por{" "}
      {href ? (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={`rounded-sm font-medium text-zinc-400 underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 hover:text-fg hover:decoration-brand/70 ${site.focusRing}`}
        >
          {DEVELOPER_CREDIT.name}
          {external ? <span className="sr-only"> (abre em nova aba)</span> : null}
        </a>
      ) : (
        <span className="font-medium text-zinc-400">{DEVELOPER_CREDIT.name}</span>
      )}
    </p>
  );
}

export function SiteFooter({ settings, links, whatsappHref, year }: { settings: PublicSettings; links: NavLink[]; whatsappHref: string; year: string }) {
  const socials = [
    { label: "Instagram", url: settings.instagramUrl },
    { label: "SoundCloud", url: settings.soundcloudUrl },
    { label: "Spotify", url: settings.spotifyUrl },
    { label: "YouTube", url: settings.youtubeUrl },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <footer className="border-t border-line bg-surface/40">
      <div className={`${site.container} grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]`}>
        <div>
          <SecretAdminLogo name={settings.artistName} className="text-3xl" />
          <p className="mt-3 max-w-sm text-muted">{settings.tagline}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <MapPin aria-hidden className="size-4 text-brand" />
            {settings.baseCity}
          </p>
        </div>

        <nav aria-label="Rodapé">
          <p className="text-xs font-semibold tracking-[0.3em] text-muted uppercase">Navegue</p>
          <ul className="mt-4 space-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={`rounded text-zinc-300 hover:text-fg ${site.focusRing}`}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-muted uppercase">Contato</p>
          <ul className="mt-4 space-y-2">
            <li>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 rounded text-zinc-300 hover:text-fg ${site.focusRing}`}>
                <WhatsappIcon className="size-4 text-brand" />
                WhatsApp
              </a>
            </li>
            {settings.contactEmail ? (
              <li>
                <a href={`mailto:${settings.contactEmail}`} className={`inline-flex items-center gap-2 rounded break-all text-zinc-300 hover:text-fg ${site.focusRing}`}>
                  <Mail aria-hidden className="size-4 shrink-0 text-brand" />
                  {settings.contactEmail}
                </a>
              </li>
            ) : null}
          </ul>
          {socials.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Redes sociais">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 rounded-full border border-white/10 px-3.5 py-1.5 text-sm text-zinc-300 transition-colors hover:border-brand/60 hover:text-fg ${site.focusRing}`}
                  >
                    {social.label}
                    <ArrowUpRight aria-hidden className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="border-t border-line">
        {/* pb-24: espaço para o botão flutuante do WhatsApp não cobrir esta linha no fim da página. */}
        <div className={`${site.container} flex flex-col gap-2 pt-6 pb-24 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4`}>
          <p>
            © {year} {settings.artistName}. Todos os direitos reservados.
          </p>
          <DeveloperCredit />
        </div>
      </div>
    </footer>
  );
}
