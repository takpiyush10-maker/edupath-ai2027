"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/onboarding/profile", label: "Onboarding" },
  { href: "/assistant", label: "Assistant" },
  { href: "/documents", label: "Documents" },
];

export function NavBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-background/90 backdrop-blur-sm dark:border-zinc-800">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3"
      >
        <Link href="/" className="text-lg font-bold tracking-tight">
          EduPath AI 🎓
        </Link>

        <div className="flex items-center gap-3">
          <button
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
            className="rounded-lg border border-zinc-300 px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 sm:hidden dark:border-zinc-700"
          >
            ☰
          </button>

          <ul
            className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col gap-2 border-b border-zinc-200 bg-background p-4 sm:static sm:flex sm:flex-row sm:items-center sm:gap-5 sm:border-0 sm:p-0 dark:border-zinc-800`}
          >
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`text-sm font-medium transition-colors hover:text-foreground ${
                    pathname === link.href
                      ? "text-foreground"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <ThemeToggle />
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
