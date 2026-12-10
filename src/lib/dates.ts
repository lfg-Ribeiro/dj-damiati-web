import { siteConfig } from "@/config/site";

/**
 * Datas de evento e de mídia são gravadas às 12:00 UTC do dia escolhido (ver schema).
 * Assim o dia nunca muda por causa de fuso, e a exibição usa timeZone "UTC".
 */

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** "2027-01-09" → Date às 12:00 UTC. Retorna null se a data não existir no calendário. */
export function dateFromISO(value: string): Date | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
    ? date
    : null;
}

/** Date gravada → "2027-01-09", para preencher <input type="date">. */
export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** "Hoje" no fuso do site, como 00:00 UTC. Eventos com eventDate >= este valor são de hoje em diante. */
export function startOfToday(now = new Date()): Date {
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: siteConfig.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

const dayFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "UTC",
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/** Data de evento ou mídia: "sáb., 09 de jan. de 2027". */
export function formatDay(date: Date): string {
  return dayFormat.format(date);
}

/** Partes para o bloco de data da agenda. */
export function dayParts(date: Date) {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...options }).format(date).replace(".", "");
  return {
    day: part({ day: "2-digit" }),
    month: part({ month: "short" }),
    weekday: part({ weekday: "short" }),
    year: part({ year: "numeric" }),
  };
}

const momentFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone: siteConfig.timeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Momento exato (ex.: quando um documento foi atualizado), no fuso do site. */
export function formatMoment(date: Date): string {
  return momentFormat.format(date);
}
