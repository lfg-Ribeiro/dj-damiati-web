/** Identidade usada no painel administrativo. Troque aqui ao replicar para outro cliente. */
export const siteConfig = {
  brandName: "DJ Damiati",
  /** Fuso usado para decidir o que é "hoje" na agenda e para exibir datas. */
  timeZone: "America/Sao_Paulo",
} as const;

/**
 * Crédito de desenvolvimento exibido no rodapé público ("Desenvolvido por …").
 * Troque `url` pelo seu contato (ex.: "https://wa.me/55DDDNUMERO", "https://instagram.com/usuario"
 * ou o endereço do portfólio). Enquanto estiver vazio ou "#", o nome aparece sem link.
 */
export const DEVELOPER_CREDIT = {
  name: "Luan Ribeiro",
  url: "",
} as const;
