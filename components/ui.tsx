import type { ReactNode, CSSProperties } from "react";

/* ── Card ── */
export function Card({
  title,
  children,
  style,
  hover = true,
}: {
  title?: string;
  children: ReactNode;
  style?: CSSProperties;
  hover?: boolean;
}) {
  return (
    <div
      className={hover ? "card" : ""}
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "16px",
        padding: "1.5rem",
        boxShadow: "var(--shadow)",
        ...(!hover
          ? {}
          : {
              transition: "box-shadow 0.2s, transform 0.2s, border-color 0.2s",
            }),
        ...style,
      }}
    >
      {title ? (
        <h2 style={{ marginBottom: "0.75rem", fontWeight: 700, fontSize: "1rem" }}>
          {title}
        </h2>
      ) : null}
      {children}
    </div>
  );
}

/* ── Button ── */
export function Button({
  children,
  type = "button",
  onClick,
  disabled,
  variant = "accent",
}: {
  children: ReactNode;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  variant?: "accent" | "ghost" | "danger";
}) {
  const base: CSSProperties = {
    borderRadius: "9999px",
    padding: "0.55rem 1.4rem",
    fontWeight: 600,
    fontSize: "0.88rem",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    border: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.18s",
  };

  const styles: Record<string, CSSProperties> = {
    accent: {
      ...base,
      background: "linear-gradient(135deg, var(--accent), var(--accent-2))",
      color: "var(--accent-fg)",
      boxShadow: "var(--shadow-md)",
    },
    ghost: {
      ...base,
      background: "transparent",
      color: "var(--fg)",
      border: "1.5px solid var(--border)",
    },
    danger: {
      ...base,
      background: "color-mix(in srgb, var(--danger) 14%, transparent)",
      color: "var(--danger)",
      border: "1.5px solid color-mix(in srgb, var(--danger) 30%, transparent)",
    },
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} style={styles[variant]}>
      {children}
    </button>
  );
}

/* ── Field ── */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 600, color: "var(--fg)" }}>
      {label}
      {hint && (
        <span style={{ fontWeight: 400, color: "var(--fg-muted)", marginLeft: "6px", fontSize: "0.8rem" }}>
          {hint}
        </span>
      )}
      <div style={{ marginTop: "6px", fontWeight: 400 }}>{children}</div>
    </label>
  );
}

const inputStyle: CSSProperties = {
  width: "100%",
  background: "var(--bg)",
  border: "1.5px solid var(--border)",
  borderRadius: "10px",
  padding: "0.55rem 0.85rem",
  fontSize: "0.9rem",
  color: "var(--fg)",
  outline: "none",
  transition: "border-color 0.18s, box-shadow 0.18s",
};

/* ── Input ── */
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`input ${props.className ?? ""}`}
      style={{ ...inputStyle, ...props.style }}
    />
  );
}

/* ── Select ── */
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`input ${props.className ?? ""}`}
      style={{ ...inputStyle, ...props.style }}
    />
  );
}

/* ── Badge ── */
export function Badge({
  children,
  color,
}: {
  children: ReactNode;
  color?: "success" | "warn" | "danger" | "accent";
}) {
  const colors: Record<string, string> = {
    success: "var(--success)",
    warn:    "var(--warn)",
    danger:  "var(--danger)",
    accent:  "var(--accent)",
  };
  const c = colors[color ?? "accent"];
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "4px",
      borderRadius: "9999px",
      padding: "0.18rem 0.7rem",
      fontSize: "0.75rem",
      fontWeight: 600,
      background: `color-mix(in srgb, ${c} 14%, transparent)`,
      color: c,
      border: `1px solid color-mix(in srgb, ${c} 28%, transparent)`,
    }}>
      {children}
    </span>
  );
}

/* ── EmptyState ── */
export function EmptyState({ text, icon = "📭" }: { text: string; icon?: string }) {
  return (
    <div style={{
      border: "1.5px dashed var(--border)",
      borderRadius: "14px",
      padding: "2.5rem 1.5rem",
      textAlign: "center",
      color: "var(--fg-muted)",
      fontSize: "0.9rem",
    }}>
      <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{icon}</div>
      {text}
    </div>
  );
}

/* ── ProgressBar ── */
export function ProgressBar({ value, max = 100, label }: { value: number; max?: number; label?: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem",
          color: "var(--fg-muted)", marginBottom: "4px" }}>
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ── StatCard ── */
export function StatCard({ icon, label, value, sub }: {
  icon: string; label: string; value: string | number; sub?: string;
}) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <div style={{ fontSize: "1.5rem" }}>{icon}</div>
      <div style={{ fontSize: "0.78rem", color: "var(--fg-muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </div>
      <div style={{ fontSize: "1.75rem", fontWeight: 800, lineHeight: 1, color: "var(--fg)" }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: "0.78rem", color: "var(--fg-muted)" }}>{sub}</div>}
    </div>
  );
}

/* ── Alert ── */
export function Alert({ type = "info", children }: {
  type?: "info" | "success" | "warn" | "danger";
  children: ReactNode;
}) {
  const colors: Record<string, string> = {
    info:    "var(--accent)",
    success: "var(--success)",
    warn:    "var(--warn)",
    danger:  "var(--danger)",
  };
  const icons: Record<string, string> = {
    info: "ℹ️", success: "✅", warn: "⚠️", danger: "❌",
  };
  const c = colors[type];
  return (
    <div style={{
      display: "flex",
      gap: "10px",
      padding: "0.85rem 1rem",
      borderRadius: "12px",
      background: `color-mix(in srgb, ${c} 10%, transparent)`,
      border: `1px solid color-mix(in srgb, ${c} 25%, transparent)`,
      color: "var(--fg)",
      fontSize: "0.88rem",
    }}>
      <span>{icons[type]}</span>
      <div>{children}</div>
    </div>
  );
}

/* ── Divider ── */
export function Divider({ label }: { label?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "var(--fg-muted)", fontSize: "0.78rem" }}>
      <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
      {label}
      <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
    </div>
  );
}
