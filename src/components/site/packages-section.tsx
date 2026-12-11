import { Clock, Speaker } from "lucide-react";

import { SectionHeading } from "@/components/site/section-heading";
import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";
import type { PublicSiteData } from "@/lib/public-data";
import { packageMessage, whatsappUrl } from "@/lib/whatsapp";

export function PackagesSection({
  packages,
  artistName,
  whatsappNumber,
}: {
  packages: PublicSiteData["packages"];
  artistName: string;
  whatsappNumber: string;
}) {
  return (
    <section id="formatos" aria-labelledby="formatos-title" className="py-24 sm:py-32">
      <div className={site.container}>
        <SectionHeading
          id="formatos-title"
          eyebrow="Formatos de contratação"
          title={
            <>
              Um set para cada <span className="text-brand">pista</span>
            </>
          }
          description="Escolha o formato do seu evento e peça o orçamento direto no WhatsApp, com a mensagem pronta."
        />

        <ul className="mt-14 grid gap-5 md:grid-cols-2">
          {packages.map((pkg, index) => (
            <li
              key={pkg.id}
              className="group reveal relative flex flex-col overflow-hidden rounded-3xl border border-line bg-surface p-7 transition-all duration-500 hover:-translate-y-1 hover:border-electric/50 hover:shadow-[0_30px_80px_-30px_rgba(239,68,68,0.35)] sm:p-9"
            >
              <div
                aria-hidden
                className="absolute -top-24 -right-24 size-56 rounded-full bg-gradient-to-br from-brand/25 to-electric/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
              />
              <span className="relative font-display text-sm font-bold text-brand tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="relative mt-4 font-display text-xl font-extrabold tracking-tight break-words hyphens-auto uppercase sm:text-2xl">{pkg.title}</h3>
              <p className="relative mt-2 font-medium text-brand-soft">{pkg.subtitle}</p>
              <p className="relative mt-4 leading-relaxed text-pretty text-muted">{pkg.description}</p>

              <dl className="relative mt-6 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-2">
                <div>
                  <dt className="flex items-center gap-2 text-xs tracking-[0.2em] text-muted uppercase">
                    <Clock aria-hidden className="size-4 text-brand" />
                    Duração
                  </dt>
                  <dd className="mt-1.5 text-zinc-200">{pkg.durationInfo}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 text-xs tracking-[0.2em] text-muted uppercase">
                    <Speaker aria-hidden className="size-4 text-brand" />
                    Estrutura
                  </dt>
                  <dd className="mt-1.5 text-zinc-200">{pkg.equipmentInfo}</dd>
                </div>
              </dl>

              {pkg.musicalStyles.length > 0 ? (
                <ul aria-label="Estilos musicais" className="relative mt-6 flex flex-wrap gap-2">
                  {pkg.musicalStyles.map((style) => (
                    <li key={style} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
                      {style}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="relative mt-auto pt-8">
                <a
                  href={whatsappUrl(whatsappNumber, packageMessage(pkg, artistName))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${site.buttonPrimary} w-full`}
                >
                  <WhatsappIcon />
                  Solicitar Orçamento deste Formato
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
