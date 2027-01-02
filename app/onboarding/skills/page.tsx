"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SkillPicker } from "@/components/skill-picker";
import { Button, Card } from "@/components/ui";
import type { SkillInput } from "@/lib/validation/schemas";

export default function SkillsPage() {
  const router = useRouter();
  const [skills, setSkills] = useState<SkillInput[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/skills");
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (response.ok) {
        const body = await response.json();
        // API returns {skillKey, level} — map to SkillInput shape for the picker
        setSkills(
          (body.skills ?? []).map((s: { skillKey: string; level: number }) => ({
            name: s.skillKey,
            category: "technical" as const,
            selfLevel: s.level as SkillInput["selfLevel"],
          }))
        );
      }
      setLoaded(true);
    })();
  }, [router]);

  return (
    <Card title="Your current skills">
      {loaded ? (
        <>
          <SkillPicker skills={skills} onChange={setSkills} />
          {error ? (
            <p
              role="alert"
              style={{
                marginTop: "12px",
                padding: "10px 16px",
                borderRadius: "10px",
                background: "color-mix(in srgb, var(--danger) 12%, transparent)",
                color: "var(--danger)",
                fontSize: "0.88rem",
              }}
            >
              {error}
            </p>
          ) : null}
          <div style={{ marginTop: "1.5rem" }}>
            <Button
              disabled={busy || skills.length === 0}
              onClick={async () => {
                setBusy(true);
                setError(null);
                // Translate picker shape → API shape {skillKey, level}
                const payload = skills.map((s) => ({
                  skillKey: s.name,
                  level: s.selfLevel,
                }));
                const response = await fetch("/api/skills", {
                  method: "PUT",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ skills: payload }),
                });
                setBusy(false);
                if (response.status === 401) {
                  router.replace("/login");
                  return;
                }
                if (!response.ok) {
                  setError("Could not save. Please try again.");
                  return;
                }
                router.push("/onboarding/assessment");
              }}
            >
              {busy ? "Saving…" : "Save and continue →"}
            </Button>
          </div>
        </>
      ) : (
        <p style={{ padding: "1rem", fontSize: "0.9rem" }}>Loading…</p>
      )}
    </Card>
  );
}
