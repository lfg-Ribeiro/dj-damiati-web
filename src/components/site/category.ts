import type { EventCategory } from "@prisma/client";

/** Cor de cada categoria no site público. */
export const categoryClass: Record<EventCategory, string> = {
  UNIVERSITARIO: "border-brand/40 bg-brand/10 text-brand-soft",
  CASAMENTO: "border-white/25 bg-white/5 text-zinc-100",
  CORPORATIVO: "border-electric/40 bg-electric/10 text-electric-soft",
  ELETRONICO: "border-electric/60 bg-electric/20 text-blue-100",
  OUTRO: "border-white/15 bg-white/5 text-zinc-400",
};
