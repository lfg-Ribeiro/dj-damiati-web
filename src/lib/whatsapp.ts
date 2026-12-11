/** Link wa.me com mensagem já escrita. */
export function whatsappUrl(number: string, message?: string): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function packageMessage(pkg: { title: string; customWhatsappMessage: string }, artistName: string): string {
  return (
    pkg.customWhatsappMessage.trim() ||
    `Olá! Vim pelo site oficial do ${artistName} e quero um orçamento para o formato "${pkg.title}".`
  );
}

type QuoteDetails = { intro: string; eventType: string; date: string; city: string };

/** Mensagem do orçamento rápido. Asteriscos viram negrito no WhatsApp. */
export function quoteMessage({ intro, eventType, date, city }: QuoteDetails): string {
  return [intro.trim(), "", `*Tipo de evento:* ${eventType}`, `*Data pretendida:* ${date}`, `*Cidade:* ${city}`].join("\n");
}
