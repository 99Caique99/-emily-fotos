"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LogoutButton } from "@/components/layout/LogoutButton";

const ITENS = [
  { href: "/admin", rotulo: "Dashboard" },
  { href: "/admin/clientes", rotulo: "Clientes" },
  { href: "/admin/galerias", rotulo: "Galerias" },
  { href: "/admin/administradores", rotulo: "Administradores" },
];

function estaAtivo(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile/tablet: barra superior compacta, com navegação em scroll horizontal. */}
      <header className="flex flex-col gap-3 border-b border-ink-100 bg-white p-4 md:hidden">
        <div className="flex items-center justify-between">
          <Link href="/admin">
            <BrandLogo tamanho="sm" />
          </Link>
          <LogoutButton />
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-1">
          {ITENS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                estaAtivo(pathname, item.href) ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100"
              )}
            >
              {item.rotulo}
            </Link>
          ))}
        </nav>
      </header>

      {/* Desktop: sidebar fixa de altura total. */}
      <aside className="sticky top-0 hidden h-screen w-60 flex-col justify-between border-r border-ink-100 bg-white p-6 md:flex">
        <div>
          <Link href="/admin">
            <BrandLogo tamanho="sm" />
          </Link>
          <nav className="mt-10 flex flex-col gap-1">
            {ITENS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  estaAtivo(pathname, item.href) ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100"
                )}
              >
                {item.rotulo}
              </Link>
            ))}
          </nav>
        </div>
        <LogoutButton />
      </aside>
    </>
  );
}
