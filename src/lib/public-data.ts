import "server-only";

import type { EventCategory, MediaType } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";

import { siteConfig } from "@/config/site";
import { PUBLIC_SITE_TAG } from "@/lib/cache-tags";
import { dayParts, formatMoment, startOfToday, toISODate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { parseVideoUrl } from "@/lib/video";

export type PublicEvent = {
  id: string;
  /** Evento privado: título, local, horário e ingressos nunca saem do servidor. */
  isPrivate: boolean;
  title: string | null;
  venue: string | null;
  startTime: string | null;
  ticketUrl: string | null;
  city: string;
  state: string;
  category: EventCategory;
  featured: boolean;
  /** "2027-01-09" */
  date: string;
  day: string;
  month: string;
  weekday: string;
  year: string;
};

export type DownloadPhoto = { id: string; title: string; url: string };

export type PublicArtist = { id: string; name: string; logoUrl: string | null };

export type PublicMedia = {
  id: string;
  type: MediaType;
  title: string;
  url: string;
  thumbnailUrl: string | null;
  category: EventCategory;
  featured: boolean;
  /** Só vídeos: endereço do player embutido. */
  embedUrl: string | null;
  provider: "youtube" | "vimeo" | null;
};

const MAX_EVENTS = 40;
const MAX_MEDIA = 60;
/** Limite do pacote "Baixar todas": evita ZIPs gigantes no celular do contratante. */
const MAX_DOWNLOAD_PHOTOS = 200;

/**
 * Tudo o que a landing page mostra, numa consulta em cache. Fica válido por até 1 hora
 * (para "próximos shows" acompanharem o calendário) e expira na hora quando algo é salvo
 * no painel, via updateTag(PUBLIC_SITE_TAG).
 */
export async function getPublicSiteData() {
  "use cache";
  cacheTag(PUBLIC_SITE_TAG);
  cacheLife("hours");

  const now = new Date();
  const today = startOfToday(now);

  const [settings, packages, events, media, artistRows, downloadPhotos] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.servicePackage.findMany({
      where: { active: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        subtitle: true,
        description: true,
        musicalStyles: true,
        durationInfo: true,
        equipmentInfo: true,
        customWhatsappMessage: true,
      },
    }),
    prisma.event.findMany({
      where: { status: "CONFIRMED", eventDate: { gte: today } },
      orderBy: [{ eventDate: "asc" }, { startTime: "asc" }],
      take: MAX_EVENTS,
    }),
    prisma.mediaItem.findMany({
      orderBy: [{ featured: "desc" }, { displayOrder: "asc" }, { createdAt: "desc" }],
      take: MAX_MEDIA,
    }),
    prisma.featuredArtist.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, logoUrl: true, active: true },
    }),
    prisma.mediaItem.findMany({
      where: { type: "PHOTO" },
      orderBy: [{ featured: "desc" }, { displayOrder: "asc" }, { createdAt: "desc" }],
      take: MAX_DOWNLOAD_PHOTOS,
      select: { id: true, title: true, url: true },
    }),
  ]);

  // Reserva: enquanto a migração não rodar (tabela vazia), usa os nomes antigos das configurações.
  const artists: PublicArtist[] =
    artistRows.length > 0
      ? artistRows.filter((artist) => artist.active).map(({ id, name, logoUrl }) => ({ id, name, logoUrl }))
      : (settings?.featuredArtists ?? []).map((name, index) => ({ id: `legacy-${index}`, name, logoUrl: null }));

  const publicEvents: PublicEvent[] = events.map((event) => {
    const isPrivate = event.visibility === "PRIVATE_BLOCKED";
    return {
      id: event.id,
      isPrivate,
      title: isPrivate ? null : event.title,
      venue: isPrivate ? null : event.venue,
      startTime: isPrivate ? null : event.startTime,
      ticketUrl: isPrivate ? null : event.ticketUrl,
      city: event.city,
      state: event.state,
      category: event.category,
      featured: !isPrivate && event.featured,
      date: toISODate(event.eventDate),
      ...dayParts(event.eventDate),
    };
  });

  const publicMedia: PublicMedia[] = media.map((item) => {
    const video = item.type === "VIDEO" ? parseVideoUrl(item.url) : null;
    return {
      id: item.id,
      type: item.type,
      title: item.title,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      category: item.category,
      featured: item.featured,
      embedUrl: video?.embedUrl ?? null,
      provider: video?.provider ?? null,
    };
  });

  // A lista já vem com destaques primeiro: a primeira foto destacada vai para o hero.
  const heroPhoto = publicMedia.find((item) => item.type === "PHOTO" && item.featured);

  return {
    settings: settings && {
      artistName: settings.artistName,
      tagline: settings.tagline,
      bioShort: settings.bioShort,
      bioFull: settings.bioFull,
      whatsappNumber: settings.whatsappNumber,
      whatsappDefaultMessage: settings.whatsappDefaultMessage,
      instagramUrl: settings.instagramUrl,
      soundcloudUrl: settings.soundcloudUrl,
      spotifyUrl: settings.spotifyUrl,
      youtubeUrl: settings.youtubeUrl,
      contactEmail: settings.contactEmail,
      baseCity: settings.baseCity,
      seoTitle: settings.seoTitle,
      seoDescription: settings.seoDescription,
      pressKitUrl: settings.pressKitUrl,
      pressKitUpdatedAt: settings.pressKitUpdatedAt ? formatMoment(settings.pressKitUpdatedAt).split(",")[0] : null,
      techRiderUrl: settings.techRiderUrl,
      mediaKitUrl: settings.mediaKitUrl,
      techRiderUpdatedAt: settings.techRiderUpdatedAt ? formatMoment(settings.techRiderUpdatedAt).split(",")[0] : null,
      updatedAt: settings.updatedAt,
    },
    packages,
    artists,
    downloadPhotos: downloadPhotos satisfies DownloadPhoto[],
    events: publicEvents,
    media: publicMedia,
    heroPhoto: heroPhoto ?? null,
    year: new Intl.DateTimeFormat("pt-BR", { timeZone: siteConfig.timeZone, year: "numeric" }).format(now),
  };
}

export type PublicSiteData = Awaited<ReturnType<typeof getPublicSiteData>>;
export type PublicSettings = NonNullable<PublicSiteData["settings"]>;
