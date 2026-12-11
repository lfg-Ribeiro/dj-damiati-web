import Link from "next/link";

import { ui } from "@/components/admin/styles";

/** Abas que trocam um parâmetro da URL (filtros e abas de página). */
export function FilterTabs({
  label,
  tabs,
  current,
}: {
  label: string;
  tabs: { value: string; label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label={label} className="mb-6 overflow-x-auto">
      <ul className="inline-flex gap-1 rounded-lg border border-white/10 bg-[#121216] p-1">
        {tabs.map((tab) => {
          const active = tab.value === current;
          return (
            <li key={tab.value}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${ui.focusRing} ${active ? "bg-[#EF4444] text-zinc-950" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"}`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
