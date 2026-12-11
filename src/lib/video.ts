export type ParsedVideo = {
  provider: "youtube" | "vimeo";
  /** Link padronizado que fica gravado. */
  url: string;
  thumbnailUrl: string | null;
  /** Endereço do player embutido (YouTube sem cookies de rastreamento). */
  embedUrl: string;
};

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_PATH =
  /^\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d{6,12})(?:\/([0-9a-f]{6,20}))?\/?$/;

/** Reconhece links do YouTube (watch, youtu.be, shorts, embed, live) e do Vimeo. */
export function parseVideoUrl(input: string): ParsedVideo | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase().replace(/^(?:www|m|music)\./, "");

  let youtubeId: string | null = null;
  if (host === "youtu.be") {
    youtubeId = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtubeId =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : (/^\/(?:shorts|embed|live|v)\/([^/]+)/.exec(url.pathname)?.[1] ?? null);
  }
  if (youtubeId && YOUTUBE_ID.test(youtubeId)) {
    return {
      provider: "youtube",
      url: `https://www.youtube.com/watch?v=${youtubeId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`,
    };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const match = VIMEO_PATH.exec(url.pathname);
    if (match) {
      // Vídeos não listados do Vimeo têm um código extra, no caminho ou em ?h=.
      const hash = match[2] ?? url.searchParams.get("h");
      const safeHash = hash && /^[0-9a-f]{6,20}$/.test(hash) ? `/${hash}` : "";
      return {
        provider: "vimeo",
        url: `https://vimeo.com/${match[1]}${safeHash}`,
        thumbnailUrl: null,
        embedUrl: `https://player.vimeo.com/video/${match[1]}?autoplay=1${safeHash ? `&h=${safeHash.slice(1)}` : ""}`,
      };
    }
  }

  return null;
}
