import Image from "next/image";

/** Fundo xadrez escuro: mostra logos brancos, escuros e transparentes. */
export const checkerboard =
  "bg-[#18181b] bg-[conic-gradient(#27272a_25%,transparent_0_50%,#27272a_0_75%,transparent_0)] bg-[length:14px_14px]";

export function LogoPreview({ src, alt, className = "h-14 w-28" }: { src: string; alt: string; className?: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10 ${checkerboard} ${className}`}>
      <Image src={src} alt={alt} fill unoptimized sizes="12rem" className="object-contain p-2" />
    </span>
  );
}
