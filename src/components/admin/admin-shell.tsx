"use client";

import type { Role } from "@prisma/client";
import {
  CalendarDays,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic2,
  Package,
  Settings,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { logoutAction } from "@/app/admin/actions";
import { RoleBadge } from "@/components/admin/badges";
import { ui } from "@/components/admin/styles";
import { hasRole } from "@/lib/roles";

type NavItem = { href: string; label: string; icon: LucideIcon; minRole?: Role };

const mainNav: NavItem[] = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/admin/modalidades", label: "Modalidades", icon: Package },
  { href: "/admin/artistas", label: "Artistas", icon: Mic2 },
  { href: "/admin/midia", label: "Fotos e vídeos", icon: Images },
  { href: "/admin/documentos", label: "Press kit e rider", icon: FileText },
];

const adminNav: NavItem[] = [
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings, minRole: "ADMIN" },
  { href: "/admin/usuarios", label: "Usuários", icon: Users, minRole: "ADMIN" },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

type ShellUser = { name: string; email: string; role: Role };

function NavLinks({ items, pathname, onNavigate }: { items: NavItem[]; pathname: string; onNavigate: () => void }) {
  return (
    <ul className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${ui.focusRing} ${active ? "bg-[#EF4444]/10 text-[#FCA5A5]" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"}`}
            >
              <Icon aria-hidden className={`size-4.5 ${active ? "text-[#EF4444]" : ""}`} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SidebarContent({
  brandName,
  user,
  pathname,
  onNavigate,
}: {
  brandName: string;
  user: ShellUser;
  pathname: string;
  onNavigate: () => void;
}) {
  const adminItems = adminNav.filter((item) => !item.minRole || hasRole(user.role, item.minRole));

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link href="/admin" onClick={onNavigate} className={`rounded text-lg font-black tracking-tighter uppercase ${ui.focusRing}`}>
          {brandName}
          <span aria-hidden className="text-[#EF4444]">.</span>
        </Link>
      </div>

      <nav aria-label="Painel" className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks items={mainNav} pathname={pathname} onNavigate={onNavigate} />
        {adminItems.length > 0 ? (
          <>
            <p className="mt-8 mb-2 px-3 text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Administração
            </p>
            <NavLinks items={adminItems} pathname={pathname} onNavigate={onNavigate} />
          </>
        ) : null}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <RoleBadge role={user.role} />
        </div>
        <p className="mt-0.5 truncate text-sm text-zinc-500">{user.email}</p>
        <form action={logoutAction} className="mt-4">
          <button type="submit" className={`${ui.buttonSecondary} w-full`}>
            <LogOut aria-hidden className="size-4" />
            Sair
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({ brandName, user, children }: { brandName: string; user: ShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#121216] lg:block">
        <SidebarContent brandName={brandName} user={user} pathname={pathname} onNavigate={close} />
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-[#09090B]/90 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" className={`rounded text-lg font-black tracking-tighter uppercase ${ui.focusRing}`}>
          {brandName}
          <span aria-hidden className="text-[#EF4444]">.</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className={ui.iconButtonLarge}
        >
          <Menu aria-hidden className="size-5" />
        </button>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/70" onClick={close} aria-hidden />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-white/10 bg-[#121216]">
            <button
              type="button"
              onClick={close}
              aria-label="Fechar menu"
              className={`${ui.iconButtonLarge} absolute top-3 right-3`}
            >
              <X aria-hidden className="size-5" />
            </button>
            <SidebarContent brandName={brandName} user={user} pathname={pathname} onNavigate={close} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">{children}</main>
      </div>
    </>
  );
}
