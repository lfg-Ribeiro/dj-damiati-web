import { MessageCircle } from "lucide-react";

/**
 * Ícone dos botões de WhatsApp. Para usar o ícone oficial, baixe o SVG nos recursos de marca
 * do WhatsApp (Meta) e troque o conteúdo deste componente: todos os botões passam a usá-lo.
 */
export function WhatsappIcon({ className = "size-5" }: { className?: string }) {
  return <MessageCircle aria-hidden className={className} />;
}
