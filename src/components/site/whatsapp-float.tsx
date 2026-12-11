import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";

export function WhatsappFloat({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className={`group fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-brand text-ink shadow-[0_10px_40px_-8px_rgba(239,68,68,0.7)] transition-[transform,background-color] hover:scale-105 hover:bg-brand-strong sm:right-6 sm:bottom-6 ${site.focusRing}`}
    >
      <WhatsappIcon className="size-6" />
      <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full border border-zinc-800 bg-surface px-3 py-1.5 text-sm font-medium whitespace-nowrap text-fg opacity-0 shadow-lg transition-opacity group-hover:opacity-100 sm:block">
        Orçamento no WhatsApp
      </span>
    </a>
  );
}
