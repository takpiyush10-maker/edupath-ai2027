import Link from "next/link";

const steps = [
  { icon: "👤", title: "Tell us about you",  text: "Your studies and your dream career." },
  { icon: "🛠️", title: "Add your skills",    text: "What you know today, rated by you." },
  { icon: "📝", title: "Take a short quiz",  text: "We check each skill for real." },
  { icon: "🔍", title: "See your gaps",      text: "What the career needs that you lack." },
  { icon: "🗺️", title: "Get your roadmap",  text: "A step-by-step plan made for you." },
];

const trust = [
  { icon: "🔒", label: "Secure by design",  text: "AI calls are server-side only. Your keys never leave AWS." },
  { icon: "🤖", label: "Powered by Bedrock", text: "Uses Amazon Bedrock — enterprise-grade AI models." },
  { icon: "📦", label: "Private storage",    text: "Files go to your private S3 bucket, never public." },
  { icon: "⚡", label: "Fast roadmaps",      text: "Get a personalised plan in under 30 seconds." },
];

export default function Home() {
  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 1.5rem" }}>

      {/* ── Hero ── */}
      <section
        className="animate-fade-up"
        style={{ textAlign: "center", padding: "5rem 0 3rem" }}
      >
        {/* Glow blob */}
        <div aria-hidden style={{
          position: "absolute",
          top: "8rem",
          left: "50%",
          transform: "translateX(-50%)",
          width: "600px",
          height: "300px",
          background: "radial-gradient(ellipse, color-mix(in srgb, var(--accent) 18%, transparent) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: -1,
        }} />

        <div className="badge" style={{ marginBottom: "1.25rem", display: "inline-flex" }}>
          ✨ AI-powered career planning
        </div>

        <h1 style={{
          fontSize: "clamp(2.2rem, 5vw, 3.8rem)",
          fontWeight: 900,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          marginBottom: "1.25rem",
        }}>
          Know your gaps.{" "}
          <span className="gradient-text">Get your path.</span>
        </h1>

        <p style={{
          maxWidth: "520px",
          margin: "0 auto 2.25rem",
          color: "var(--fg-muted)",
          fontSize: "1.05rem",
          lineHeight: 1.7,
        }}>
          EduPath AI compares your skills with your target career,
          then builds a personal learning roadmap you can track.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
          <Link href="/onboarding/profile" className="btn-accent">
            🚀 Start for free
          </Link>
          <Link href="/login" className="btn-ghost">
            Log in
          </Link>
        </div>

        {/* Social proof */}
        <p style={{ marginTop: "1.5rem", color: "var(--fg-muted)", fontSize: "0.82rem" }}>
          🎓 Built for students · 🔒 Private by default · ⚡ Roadmap in 30s
        </p>
      </section>

      {/* ── Steps ── */}
      <section style={{ padding: "1rem 0 3rem" }}>
        <h2 style={{
          textAlign: "center",
          fontWeight: 800,
          fontSize: "1.4rem",
          marginBottom: "1.75rem",
          letterSpacing: "-0.02em",
        }}>
          How it works
        </h2>
        <div
          className="stagger"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1rem",
          }}
        >
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="card animate-fade-up"
              style={{ position: "relative", overflow: "hidden" }}
            >
              {/* Step number watermark */}
              <span style={{
                position: "absolute",
                top: "8px",
                right: "12px",
                fontSize: "2.5rem",
                fontWeight: 900,
                color: "color-mix(in srgb, var(--accent) 10%, transparent)",
                lineHeight: 1,
                userSelect: "none",
              }}>{i + 1}</span>

              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>{step.icon}</div>
              <h3 style={{ fontWeight: 700, fontSize: "0.92rem", marginBottom: "0.4rem" }}>
                {step.title}
              </h3>
              <p style={{ fontSize: "0.82rem", color: "var(--fg-muted)", lineHeight: 1.5 }}>
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Trust ── */}
      <section style={{ padding: "1rem 0 4rem" }}>
        <h2 style={{
          textAlign: "center",
          fontWeight: 800,
          fontSize: "1.4rem",
          marginBottom: "1.75rem",
          letterSpacing: "-0.02em",
        }}>
          Built to trust
        </h2>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}>
          {trust.map((t) => (
            <div key={t.label} className="card" style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <span style={{
                fontSize: "1.4rem",
                width: "2.4rem",
                height: "2.4rem",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: "color-mix(in srgb, var(--accent) 12%, transparent)",
                borderRadius: "10px",
                flexShrink: 0,
              }}>{t.icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "3px" }}>{t.label}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--fg-muted)", lineHeight: 1.5 }}>{t.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section style={{ marginBottom: "4rem" }}>
        <div style={{
          background: "linear-gradient(135deg, var(--accent), var(--accent-2))",
          borderRadius: "20px",
          padding: "2.5rem 2rem",
          textAlign: "center",
          boxShadow: "var(--shadow-md)",
          color: "var(--accent-fg)",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* bg pattern */}
          <div aria-hidden style={{
            position: "absolute", inset: 0,
            backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.06) 0%, transparent 40%)",
            pointerEvents: "none",
          }} />
          <h2 style={{ fontWeight: 900, fontSize: "1.6rem", marginBottom: "0.5rem", position: "relative" }}>
            Ready to find your path? 🎯
          </h2>
          <p style={{ opacity: 0.9, marginBottom: "1.5rem", fontSize: "0.95rem", position: "relative" }}>
            Create your free account and get your AI roadmap in minutes.
          </p>
          <Link href="/signup" style={{
            display: "inline-block",
            background: "rgba(255,255,255,0.18)",
            backdropFilter: "blur(8px)",
            border: "1.5px solid rgba(255,255,255,0.4)",
            borderRadius: "9999px",
            padding: "0.65rem 1.75rem",
            fontWeight: 700,
            fontSize: "0.92rem",
            color: "inherit",
            textDecoration: "none",
            transition: "background 0.18s",
            position: "relative",
          }}>
            Create free account →
          </Link>
        </div>
      </section>

    </div>
  );
}
