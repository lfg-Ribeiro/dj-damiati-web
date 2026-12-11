import { Download, ExternalLink, FileText, Images, MessageCircle } from "lucide-react";
import Image from "next/image";

import { DownloadAllPhotos } from "@/components/site/download-all-photos";
import { QuoteForm } from "@/components/site/quote-form";
import { SectionHeading } from "@/components/site/section-heading";
import { site } from "@/components/site/styles";
import type { DownloadPhoto, PublicMedia, PublicSettings } from "@/lib/public-data";
import { slugify } from "@/lib/slug";

function DocumentCard({ title, description, url, updatedAt }: { title: string; description: string; url: string; updatedAt: string | null }) {
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-ink/60 p-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <FileText aria-hidden className="size-6" />
      </span>
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-display text-lg font-bold uppercase">{title}</p>
        <p className="text-sm text-muted">
          {description}
          {updatedAt ? ` · Atualizado em ${updatedAt}` : ""}
        </p>
      </div>
      <a href={url} target="_blank" rel="noopener noreferrer" download className={`${site.buttonSecondary} ${site.buttonSmall}`}>
        <Download aria-hidden className="size-4" />
        Baixar PDF
      </a>
    </li>
  );
}

const MEDIA_KIT_LIMIT = 12;

/** Link que força o download no Supabase Storage (?download=nome-do-arquivo). */
function downloadUrl(photo: PublicMedia, index: number) {
  const extension = /\.(jpe?g|png|webp)$/i.exec(new URL(photo.url).pathname)?.[1] ?? "jpg";
  const name = `${slugify(photo.title)}-${index + 1}.${extension.toLowerCase()}`;
  const url = new URL(photo.url);
  url.searchParams.set("download", name);
  return { href: url.toString(), name };
}

function MediaKit({
  photos,
  allPhotos,
  artistName,
  externalUrl,
}: {
  photos: PublicMedia[];
  allPhotos: DownloadPhoto[];
  artistName: string;
  externalUrl: string | null;
}) {
  const shown = photos.slice(0, MEDIA_KIT_LIMIT);
  return (
    <div className="reveal rounded-3xl border border-zinc-800 bg-surface/80 p-6 sm:p-10 lg:col-span-2">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.3em] text-electric-soft uppercase">
            <Images aria-hidden className="size-4" />
            Media kit
          </p>
          <h3 className="mt-3 font-display text-2xl font-extrabold uppercase sm:text-3xl">Fotos oficiais para divulgação</h3>
          <p className="mt-2 max-w-2xl text-muted">
            Imagens em alta resolução liberadas para flyers e posts de eventos com {artistName}. Baixe todas de uma vez ou
            toque numa foto para baixar só ela.
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-start gap-3">
        <DownloadAllPhotos photos={allPhotos} artistName={artistName} />
        {externalUrl ? (
          <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={site.buttonOutline}>
            <ExternalLink aria-hidden className="size-4" />
            Media kit completo
          </a>
        ) : null}
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {shown.map((photo, index) => {
          const file = downloadUrl(photo, index);
          return (
            <li key={photo.id}>
              <a
                href={file.href}
                download={file.name}
                aria-label={`Baixar foto oficial ${index + 1} (${photo.title})`}
                className={`group relative block aspect-[4/5] overflow-hidden rounded-xl border border-zinc-800 bg-ink ${site.focusRing}`}
              >
                <Image src={photo.url} alt="" fill sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <span aria-hidden className="absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full bg-ink/80 text-fg backdrop-blur transition-colors group-hover:bg-brand group-hover:text-ink">
                  <Download className="size-4" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {photos.length > shown.length ? <p className="mt-4 text-sm text-muted">Precisa de outras fotos? Peça pelo WhatsApp.</p> : null}
    </div>
  );
}

export function BookingSection({
  settings,
  photos,
  allPhotos,
  whatsappHref,
}: {
  settings: PublicSettings;
  photos: PublicMedia[];
  allPhotos: DownloadPhoto[];
  whatsappHref: string;
}) {
  const hasDocuments = Boolean(settings.pressKitUrl || settings.techRiderUrl);

  return (
    <section id="contratar" aria-labelledby="contratar-title" className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
      <div className={`${site.container} relative grid gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div className="reveal">
          <SectionHeading
            id="contratar-title"
            eyebrow="Central do contratante"
            title={
              <>
                Leve essa energia para o <span className="text-brand">seu evento</span>
              </>
            }
            description="Produtores e casas de show: baixem o material oficial e confiram as necessidades técnicas antes de fechar."
          />

          {hasDocuments ? (
            <ul className="mt-10 space-y-3">
              {settings.pressKitUrl ? (
                <DocumentCard title="Press kit" description="Bio, fotos e contatos" url={settings.pressKitUrl} updatedAt={settings.pressKitUpdatedAt} />
              ) : null}
              {settings.techRiderUrl ? (
                <DocumentCard title="Rider técnico" description="Cabine, som e camarim" url={settings.techRiderUrl} updatedAt={settings.techRiderUpdatedAt} />
              ) : null}
            </ul>
          ) : (
            <p className="mt-10 rounded-2xl border border-line bg-ink/60 p-5 text-muted">
              Press kit e rider técnico enviados sob consulta.{" "}
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-soft underline-offset-4 hover:underline">
                Peça pelo WhatsApp
              </a>
              .
            </p>
          )}

          {settings.contactEmail ? (
            <p className="mt-6 text-sm text-muted">
              Prefere e-mail?{" "}
              <a href={`mailto:${settings.contactEmail}`} className="font-medium text-fg underline-offset-4 hover:underline">
                {settings.contactEmail}
              </a>
            </p>
          ) : null}
        </div>

        <div className="reveal rounded-3xl border border-zinc-800 bg-surface/90 p-6 shadow-[0_40px_120px_-40px_rgba(239,68,68,0.35)] backdrop-blur sm:p-10">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.3em] text-brand uppercase">
            <MessageCircle aria-hidden className="size-4" />
            Orçamento rápido
          </p>
          <h3 className="mt-3 font-display text-3xl font-extrabold uppercase">Consulte sua data</h3>
          <p className="mt-2 mb-8 text-muted">Três respostas e a mensagem sai pronta para o WhatsApp do {settings.artistName}.</p>
          <QuoteForm whatsappNumber={settings.whatsappNumber} intro={settings.whatsappDefaultMessage} />
        </div>

        {photos.length > 0 ? (
          <MediaKit photos={photos} allPhotos={allPhotos} artistName={settings.artistName} externalUrl={settings.mediaKitUrl} />
        ) : null}
      </div>
    </section>
  );
}
