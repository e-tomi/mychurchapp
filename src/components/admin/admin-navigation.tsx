"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import LogoutButton from "@/components/auth/logout-button";

const navigationItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Members", href: "/members" },
  { label: "Departments", href: "/departments" },
  { label: "Leadership Roles", href: "/leadership-roles" },
  { label: "Import Members", href: "/import" },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    return pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-surface">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/dashboard" className="shrink-0 text-lg font-bold tracking-tight">
          MyChurch<span className="text-accent">Admin</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden h-16 items-stretch gap-1 md:flex">
          {navigationItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center border-b-2 px-3 text-sm font-medium transition-colors ${
                  active
                    ? "border-accent text-accent"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LogoutButton />
          <button
            type="button"
            className="rounded-md border px-3 py-2 text-sm font-medium md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-admin-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-admin-navigation"
          aria-label="Main navigation"
          className="border-t px-4 py-2 md:hidden"
        >
          {navigationItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-md px-3 py-3 text-sm font-medium ${
                  active ? "bg-accent-soft text-accent" : "text-muted hover:bg-background"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}