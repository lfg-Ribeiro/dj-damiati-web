import { siteConfig } from "@/config/site";
import type { PublicSiteData } from "@/lib/public-data";
import { siteUrl } from "@/lib/site-url";

/** "-03:00" para a data no fuso do site. */
function utcOffset(isoDate: string): string {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: siteConfig.timeZone, timeZoneName: "longOffset" })
    .formatToParts(new Date(`${isoDate}T12:00:00Z`))
    .find((item) => item.type === "timeZoneName")?.value;
  return /GMT([+-]\d{2}:\d{2})/.exec(part ?? "")?.[1] ?? "+00:00";
}

/**
 * Schema.org MusicGroup + próximos shows públicos, para resultados ricos no Google.
 * Datas reservadas (eventos privados) ficam de fora.
 */
export function JsonLd({ data }: { data: PublicSiteData }) {
  const { settings } = data;
  if (!settings) return null;

  const url = siteUrl();
  const genres = [...new Set(data.packages.flatMap((pkg) => pkg.musicalStyles))].slice(0, 8);
  const sameAs = [settings.instagramUrl, settings.soundcloudUrl, settings.spotifyUrl, settings.youtubeUrl].filter(Boolean);

  const group = {
    "@type": ["MusicGroup", "PerformingGroup"],
    "@id": `${url}/#artista`,
    name: settings.artistName,
    url,
    description: settings.bioShort,
    slogan: settings.tagline,
    ...(data.heroPhoto ? { image: data.heroPhoto.url } : {}),
    ...(genres.length ? { genre: genres } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    location: { "@type": "Place", name: settings.baseCity, address: { "@type": "PostalAddress", addressCountry: "BR" } },
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    telephone: `+${settings.whatsappNumber}`,
  };

  const events = data.events
    .filter((event) => !event.isPrivate)
    .map((event) => ({
      "@type": "MusicEvent",
      name: event.title,
      startDate: event.startTime ? `${event.date}T${event.startTime}:00${utcOffset(event.date)}` : event.date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: event.venue ?? `${event.city}/${event.state}`,
        address: { "@type": "PostalAddress", addressLocality: event.city, addressRegion: event.state, addressCountry: "BR" },
      },
      performer: { "@id": `${url}/#artista` },
      ...(event.ticketUrl ? { offers: { "@type": "Offer", url: event.ticketUrl, availability: "https://schema.org/InStock" } } : {}),
    }));

  const json = { "@context": "https://schema.org", "@graph": [{ ...group, ...(events.length ? { event: events } : {}) }] };

  return (
    <script
      type="application/ld+json"
      // "<" escapado impede que um texto do painel feche a tag <script>.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }}
    />
  );
}
