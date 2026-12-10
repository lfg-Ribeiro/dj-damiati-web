import { z } from "zod";

import { requiredText, tagList } from "@/lib/validations/shared";

export const servicePackageSchema = z.object({
  title: requiredText("o título", 100),
  subtitle: requiredText("o subtítulo", 160),
  description: requiredText("a descrição", 2000),
  musicalStyles: tagList("estilos", 20, 40).refine((items) => items.length > 0, "Adicione ao menos um estilo."),
  durationInfo: requiredText("a duração", 200),
  equipmentInfo: requiredText("as informações de equipamento", 500),
  customWhatsappMessage: requiredText("a mensagem do WhatsApp", 500),
  displayOrder: z.coerce
    .number({ error: "Informe um número." })
    .int("Use um número inteiro.")
    .min(0, "Use um número a partir de 0.")
    .max(999, "Use um número até 999."),
});
