"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored ? stored === "dark" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  if (dark === null) return null;

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      style={{
        background: dark
          ? "linear-gradient(135deg,#1e1e3a,#13131f)"
          : "linear-gradient(135deg,#f8f9fc,#eef2ff)",
        border: "1.5px solid var(--border)",
        borderRadius: "9999px",
        padding: "0.35rem 0.9rem",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "0.82rem",
        fontWeight: 600,
        color: "var(--fg)",
        boxShadow: "var(--shadow)",
        transition: "all 0.2s",
      }}
    >
      <span style={{ fontSize: "1rem", transition: "transform 0.3s", display: "inline-block",
        transform: dark ? "rotate(0deg)" : "rotate(180deg)" }}>
        {dark ? "🌙" : "☀️"}
      </span>
      {dark ? "Dark" : "Light"}
    </button>
  );
}
