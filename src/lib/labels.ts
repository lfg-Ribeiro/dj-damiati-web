import type { EventCategory, EventStatus, EventVisibility, Role } from "@prisma/client";

export const eventCategoryLabels: Record<EventCategory, string> = {
  UNIVERSITARIO: "Universitário",
  CASAMENTO: "Casamento",
  CORPORATIVO: "Corporativo",
  ELETRONICO: "Eletrônico",
  OUTRO: "Outro",
};

export const eventVisibilityLabels: Record<EventVisibility, string> = {
  PUBLIC: "Público",
  PRIVATE_BLOCKED: "Data bloqueada",
};

export const eventStatusLabels: Record<EventStatus, string> = {
  CONFIRMED: "Confirmado",
  CANCELLED: "Cancelado",
  COMPLETED: "Realizado",
};

export const roleLabels: Record<Role, string> = {
  ADMIN: "Administrador",
  EDITOR: "Editor",
};

type Tuple<T extends string> = [T, ...T[]];
const keysOf = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as Tuple<T>;

export const EVENT_CATEGORIES = keysOf(eventCategoryLabels);
export const EVENT_VISIBILITIES = keysOf(eventVisibilityLabels);
export const EVENT_STATUSES = keysOf(eventStatusLabels);
export const ROLES = keysOf(roleLabels);

export function toOptions<T extends string>(labels: Record<T, string>) {
  return keysOf(labels).map((value) => ({ value, label: labels[value] }));
}

export const BRAZIL_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;
