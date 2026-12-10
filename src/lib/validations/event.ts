import { z } from "zod";

import { BRAZIL_STATES, EVENT_CATEGORIES, EVENT_STATUSES, EVENT_VISIBILITIES } from "@/lib/labels";
import { checkbox, isoDate, optionalText, optionalUrl, requiredText } from "@/lib/validations/shared";

export const eventSchema = z.object({
  title: requiredText("o título", 120),
  eventDate: isoDate,
  startTime: z
    .string()
    .trim()
    .nullish()
    .transform((value) => value || null)
    .pipe(z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Use o formato 22:00.").nullable()),
  city: requiredText("a cidade", 80),
  state: z.enum(BRAZIL_STATES, { error: "Escolha o estado." }),
  venue: optionalText(120),
  category: z.enum(EVENT_CATEGORIES, { error: "Escolha a categoria." }),
  visibility: z.enum(EVENT_VISIBILITIES, { error: "Escolha a visibilidade." }),
  status: z.enum(EVENT_STATUSES, { error: "Escolha o status." }),
  ticketUrl: optionalUrl,
  featured: checkbox,
});
