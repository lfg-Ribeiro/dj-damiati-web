import type { ReactNode } from "react";

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className={`flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-brand uppercase ${align === "center" ? "justify-center" : ""}`}>
        <span aria-hidden className="h-px w-8 bg-brand" />
        {eyebrow}
      </p>
      <h2 id={id} className="mt-4 font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase sm:text-6xl">
        {title}
      </h2>
      {description ? <p className="mt-5 text-lg text-pretty text-muted">{description}</p> : null}
    </div>
  );
}
