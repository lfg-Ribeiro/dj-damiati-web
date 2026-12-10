/**
 * Classes do painel em um só lugar. Cores da identidade:
 * fundo #09090B, superfície #121216, acento #F97316.
 */
const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]";

const buttonCore = `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;
const buttonBase = `${buttonCore} h-10 px-4`;
/** Botão quadrado só com ícone: sem padding lateral, para o ícone não ser espremido. */
const iconBase = `${buttonCore} size-9`;

export const ui = {
  focusRing,
  card: "rounded-xl border border-white/10 bg-[#121216]",
  input:
    "h-11 w-full rounded-lg border border-white/10 bg-[#09090B] px-3.5 text-base text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus-visible:border-[#F97316] focus-visible:ring-2 focus-visible:ring-[#F97316]/30 aria-invalid:border-red-400 sm:text-sm",
  textarea:
    "min-h-28 w-full rounded-lg border border-white/10 bg-[#09090B] px-3.5 py-2.5 text-base text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus-visible:border-[#F97316] focus-visible:ring-2 focus-visible:ring-[#F97316]/30 aria-invalid:border-red-400 sm:text-sm",
  label: "mb-1.5 block text-sm font-medium text-zinc-300",
  hint: "mt-1.5 text-sm text-zinc-500",
  error: "mt-1.5 text-sm text-red-400",
  buttonPrimary: `${buttonBase} bg-[#F97316] text-zinc-950 hover:bg-[#FB923C]`,
  buttonSecondary: `${buttonBase} border border-white/15 text-zinc-100 hover:bg-white/5`,
  buttonDanger: `${buttonBase} bg-red-500 text-white hover:bg-red-400`,
  buttonGhost: `${buttonCore} h-10 px-3 text-zinc-300 hover:bg-white/5 hover:text-zinc-100`,
  buttonGhostDanger: `${buttonCore} h-10 px-3 text-red-300 hover:bg-red-500/10 hover:text-red-200`,
  iconButton: `${iconBase} text-zinc-300 hover:bg-white/5 hover:text-zinc-100`,
  /** Versão maior, para o menu do celular (área de toque de 40 px). */
  iconButtonLarge: `${buttonCore} size-10 text-zinc-300 hover:bg-white/5 hover:text-zinc-100`,
  iconButtonDanger: `${iconBase} text-red-300 hover:bg-red-500/10 hover:text-red-200`,
};
