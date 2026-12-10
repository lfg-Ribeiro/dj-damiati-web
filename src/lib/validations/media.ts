import { z } from "zod";

import { EVENT_CATEGORIES } from "@/lib/labels";
import { UPLOAD_KIND_NAMES } from "@/lib/uploads";
import { parseVideoUrl } from "@/lib/video";
import { checkbox, optionalIsoDate, requiredText } from "@/lib/validations/shared";

const category = z.enum(EVENT_CATEGORIES, { error: "Escolha a categoria." });

export const uploadRequestSchema = z.object({
  kind: z.enum(UPLOAD_KIND_NAMES),
  contentType: z.string().max(100),
  size: z.number().int().nonnegative(),
});

export const photoSchema = z.object({
  path: z.string().max(200),
  title: requiredText("o título", 120),
  category,
  eventDate: optionalIsoDate,
  featured: checkbox,
});

export const videoSchema = z.object({
  title: requiredText("o título", 120),
  url: z
    .string({ error: "Cole o link do vídeo." })
    .trim()
    .min(1, "Cole o link do vídeo.")
    .max(500, "Use no máximo 500 caracteres.")
    .transform((value, ctx) => {
      const video = parseVideoUrl(value);
      if (!video) {
        ctx.addIssue({ code: "custom", message: "Use um link de vídeo do YouTube ou do Vimeo." });
        return z.NEVER;
      }
      return video;
    }),
  category,
  eventDate: optionalIsoDate,
  featured: checkbox,
});

export const documentSchema = z.object({
  kind: z.enum(["pressKit", "techRider"]),
  path: z.string().max(200),
});
