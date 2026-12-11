"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { SecretAdminLogo } from "@/components/site/secret-admin-logo";
import { site } from "@/components/site/styles";
import { WhatsappIcon } from "@/components/site/whatsapp-icon";

export type NavLink = { href: string; label: string };

export function SiteHeader({ brand, links, whatsappHref }: { brand: string; links: NavLink[]; whatsappHref: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-zinc-800/80 backdrop-blur-md transition-colors ${open ? "bg-[#09090B]/95" : "bg-[#09090B]/85"}`}
    >
      <div className={`${site.container} flex h-16 items-center justify-between gap-6 sm:h-20`}>
        <SecretAdminLogo name={brand} className="text-xl sm:text-2xl" />

        <nav aria-label="Seções" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-fg ${site.focusRing}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* No celular, o botão flutuante já leva ao WhatsApp. */}
          <div className="hidden md:block">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${site.buttonPrimary} ${site.buttonSmall}`}>
              <WhatsappIcon className="size-4" />
              Orçamento via WhatsApp
            </a>
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-site"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className={`flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 lg:hidden ${site.focusRing}`}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="menu-site" aria-label="Seções" className="border-t border-white/[0.06] lg:hidden">
          <ul className={`${site.container} flex flex-col py-4`}>
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg py-3 font-display text-2xl font-bold uppercase ${site.focusRing}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="mt-4">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`${site.buttonPrimary} w-full`}>
                <WhatsappIcon className="size-4" />
                Orçamento via WhatsApp
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
