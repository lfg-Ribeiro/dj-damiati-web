import type { Metadata } from "next";

import { AgendaSection } from "@/components/site/agenda-section";
import { Authority } from "@/components/site/authority";
import { BookingSection } from "@/components/site/booking-section";
import { GallerySection } from "@/components/site/gallery-section";
import { Hero } from "@/components/site/hero";
import { JsonLd } from "@/components/site/json-ld";
import { PackagesSection } from "@/components/site/packages-section";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader, type NavLink } from "@/components/site/site-header";
import { WhatsappFloat } from "@/components/site/whatsapp-float";
import { siteConfig } from "@/config/site";
import { getPublicSiteData } from "@/lib/public-data";
import { whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, heroPhoto } = await getPublicSiteData();
  if (!settings) return { title: siteConfig.brandName, robots: { index: false } };

  const title = settings.seoTitle || `${settings.artistName} | ${settings.tagline}`;
  const description = settings.seoDescription || settings.bioShort;
  const images = heroPhoto ? [{ url: heroPhoto.url, alt: heroPhoto.title }] : undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: settings.artistName, title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images: images?.map((image) => image.url) },
  };
}

export default async function HomePage() {
  const data = await getPublicSiteData();
  const { settings } = data;

  if (!settings) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 text-center">
        <div>
          <p className="font-display text-4xl font-extrabold uppercase">
            {siteConfig.brandName}
            <span className="text-brand">.</span>
          </p>
          <p className="mt-3 text-muted">Site em configuração. Volte em breve.</p>
        </div>
      </main>
    );
  }

  const whatsappHref = whatsappUrl(settings.whatsappNumber, settings.whatsappDefaultMessage);

  const links: NavLink[] = [
    { href: "#sobre", label: "Sobre" },
    ...(data.packages.length > 0 ? [{ href: "#formatos", label: "Formatos" }] : []),
    { href: "#agenda", label: "Agenda" },
    ...(data.media.length > 0 ? [{ href: "#midia", label: "Mídia" }] : []),
    { href: "#contratar", label: "Contratar" },
  ];

  return (
    <>
      <JsonLd data={data} />
      <SiteHeader brand={settings.artistName} links={links} whatsappHref={whatsappHref} />
      <main>
        <Hero
          settings={settings}
          photo={data.heroPhoto}
          nextEvent={data.events[0] ?? null}
          bookedDates={data.events.length}
        />
        <Authority settings={settings} artists={data.artists} />
        {data.packages.length > 0 ? (
          <PackagesSection packages={data.packages} artistName={settings.artistName} whatsappNumber={settings.whatsappNumber} />
        ) : null}
        <AgendaSection events={data.events} whatsappHref={whatsappHref} />
        {data.media.length > 0 ? <GallerySection items={data.media} /> : null}
        <BookingSection
          settings={settings}
          photos={data.media.filter((item) => item.type === "PHOTO")}
          allPhotos={data.downloadPhotos}
          whatsappHref={whatsappHref}
        />
      </main>
      <SiteFooter settings={settings} links={links} whatsappHref={whatsappHref} year={data.year} />
      <WhatsappFloat href={whatsappHref} />
    </>
  );
}
