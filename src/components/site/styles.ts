/** Classes do site público (tokens de cor em globals.css). */
const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const button = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 ${focusRing}`;

export const site = {
  focusRing,
  container: "mx-auto w-full max-w-7xl px-5 sm:px-8",
  buttonPrimary: `${button} h-12 bg-brand px-6 text-ink shadow-[0_0_0_0_rgba(239,68,68,0.5)] hover:-translate-y-0.5 hover:bg-brand-strong hover:shadow-[0_10px_40px_-10px_rgba(239,68,68,0.7)]`,
  buttonSecondary: `${button} h-12 border border-white/15 bg-white/5 px-6 text-fg backdrop-blur hover:border-white/30 hover:bg-white/10`,
  buttonOutline: `${button} h-12 border border-zinc-700 bg-ink/60 px-6 text-fg hover:border-zinc-500 hover:bg-zinc-900`,
  buttonSmall: `${button} h-10 px-4 text-sm`,
  chip: `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${focusRing}`,
};
