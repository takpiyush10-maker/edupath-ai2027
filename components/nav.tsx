"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/dashboard",          label: "Dashboard",  icon: "📊" },
  { href: "/onboarding/profile", label: "Onboarding", icon: "🧭" },
  { href: "/assistant",          label: "Assistant",  icon: "🤖" },
  { href: "/documents",          label: "Documents",  icon: "📁" },
];

export function NavBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header style={{
      position: "sticky",
      top: 0,
      zIndex: 50,
      background: "color-mix(in srgb, var(--bg-card) 85%, transparent)",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
      borderBottom: "1px solid var(--border)",
      boxShadow: "0 1px 0 0 var(--border)",
    }}>
      <nav
        aria-label="Main"
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 1.5rem",
          height: "58px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        {/* Logo */}
        <Link href="/" style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontWeight: 800,
          fontSize: "1.1rem",
          letterSpacing: "-0.02em",
          textDecoration: "none",
          color: "var(--fg)",
        }}>
          <span style={{
            width: 32, height: 32,
            background: "linear-gradient(135deg, var(--accent), var(--accent-2))",
            borderRadius: "8px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
            boxShadow: "var(--shadow-md)",
          }}>🎓</span>
          <span className="gradient-text">EduPath AI</span>
        </Link>

        {/* Desktop links */}
        <ul style={{
          display: "flex",
          alignItems: "center",
          gap: "0.25rem",
          listStyle: "none",
          margin: 0,
          padding: 0,
        }} className="hidden sm:flex">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "0.35rem 0.85rem",
                    borderRadius: "9999px",
                    fontSize: "0.85rem",
                    fontWeight: active ? 600 : 500,
                    color: active ? "var(--accent)" : "var(--fg-muted)",
                    background: active
                      ? "color-mix(in srgb, var(--accent) 12%, transparent)"
                      : "transparent",
                    border: active
                      ? "1px solid color-mix(in srgb, var(--accent) 25%, transparent)"
                      : "1px solid transparent",
                    textDecoration: "none",
                    transition: "all 0.18s",
                  }}
                >
                  <span style={{ fontSize: "0.9rem" }}>{link.icon}</span>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <ThemeToggle />
          {/* Mobile burger */}
          <button
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
            style={{
              display: "none",
              border: "1.5px solid var(--border)",
              borderRadius: "8px",
              padding: "0.3rem 0.6rem",
              background: "transparent",
              cursor: "pointer",
              fontSize: "1rem",
              color: "var(--fg)",
            }}
            className="sm:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div style={{
          borderTop: "1px solid var(--border)",
          background: "var(--bg-card)",
          padding: "0.75rem 1.5rem 1rem",
        }}>
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "0.6rem 0.75rem",
                  borderRadius: "10px",
                  marginBottom: "2px",
                  fontSize: "0.9rem",
                  fontWeight: active ? 600 : 400,
                  color: active ? "var(--accent)" : "var(--fg)",
                  background: active ? "color-mix(in srgb, var(--accent) 10%, transparent)" : "transparent",
                  textDecoration: "none",
                }}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
