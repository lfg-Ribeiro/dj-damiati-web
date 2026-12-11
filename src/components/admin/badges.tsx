import type { EventCategory, EventStatus, EventVisibility, Role } from "@prisma/client";
import type { ReactNode } from "react";

import { eventCategoryLabels, eventStatusLabels, eventVisibilityLabels, roleLabels } from "@/lib/labels";

const tones = {
  brand: "bg-[#EF4444]/15 text-[#FCA5A5] ring-[#EF4444]/30",
  solidBrand: "bg-[#EF4444] text-zinc-950 ring-transparent",
  green: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  red: "bg-red-500/15 text-red-300 ring-red-500/30",
  blue: "bg-[#3B82F6]/15 text-blue-300 ring-[#3B82F6]/30",
  violet: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  pink: "bg-pink-500/15 text-pink-300 ring-pink-500/30",
  zinc: "bg-white/5 text-zinc-300 ring-white/15",
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({ tone = "zinc", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

const categoryTone: Record<EventCategory, BadgeTone> = {
  UNIVERSITARIO: "brand",
  CASAMENTO: "pink",
  CORPORATIVO: "blue",
  ELETRONICO: "violet",
  OUTRO: "zinc",
};

const statusTone: Record<EventStatus, BadgeTone> = {
  CONFIRMED: "green",
  CANCELLED: "zinc",
  COMPLETED: "zinc",
};

export function CategoryBadge({ category }: { category: EventCategory }) {
  return <Badge tone={categoryTone[category]}>{eventCategoryLabels[category]}</Badge>;
}

export function StatusBadge({ status }: { status: EventStatus }) {
  return <Badge tone={statusTone[status]}>{eventStatusLabels[status]}</Badge>;
}

export function VisibilityBadge({ visibility }: { visibility: EventVisibility }) {
  return (
    <Badge tone={visibility === "PUBLIC" ? "zinc" : "red"}>{eventVisibilityLabels[visibility]}</Badge>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={role === "ADMIN" ? "solidBrand" : "zinc"}>{roleLabels[role]}</Badge>;
}
