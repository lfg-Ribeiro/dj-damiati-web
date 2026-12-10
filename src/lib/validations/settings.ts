import { z } from "zod";

import {
  optionalEmail,
  optionalText,
  optionalUrl,
  requiredText,
  tagList,
} from "@/lib/validations/shared";

export const settingsSchema = z.object({
  artistName: requiredText("o nome artístico", 80),
  tagline: requiredText("o slogan", 120),
  bioShort: requiredText("a bio curta", 300),
  bioFull: requiredText("a bio completa", 3000),
  whatsappNumber: z
    .string({ error: "Informe o WhatsApp." })
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(
      z
        .string()
        .regex(/^[1-9]\d{11,14}$/, "Use DDI + DDD + número, como 5545998558106."),
    ),
  whatsappDefaultMessage: requiredText("a mensagem padrão", 500),
  instagramUrl: optionalUrl,
  soundcloudUrl: optionalUrl,
  spotifyUrl: optionalUrl,
  youtubeUrl: optionalUrl,
  contactEmail: optionalEmail,
  baseCity: requiredText("a cidade base", 120),
  featuredArtists: tagList("artistas", 40, 60),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
});
