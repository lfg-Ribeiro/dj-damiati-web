import { z } from "zod";

import { checkbox, requiredText } from "@/lib/validations/shared";

export const artistSchema = z.object({
  name: requiredText("o nome artístico", 80),
  active: checkbox,
  /** Caminho de um logotipo recém-enviado ao Storage (pasta artists/). */
  logoPath: z.string().max(200).nullish(),
  /** Tirar o logotipo atual sem enviar outro. */
  removeLogo: checkbox,
});
