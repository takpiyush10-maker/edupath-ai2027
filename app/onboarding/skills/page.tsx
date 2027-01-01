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
      if (response.ok) {
        const body = await response.json();
        setSkills(
          (body.skills ?? []).map((skill: SkillInput) => ({
            name: skill.name,
            category: skill.category,
            selfLevel: skill.selfLevel,
          }))
        );
      }
      setLoaded(true);
    })();
  }, []);

  return (
    <Card title="Your current skills">
      {loaded ? (
        <>
          <SkillPicker skills={skills} onChange={setSkills} />
          {error ? <p role="alert">{error}</p> : null}
          <div className="mt-6">
            <Button
              disabled={busy || skills.length === 0}
              onClick={async () => {
                setBusy(true);
                setError(null);
                const response = await fetch("/api/skills", {
                  method: "PUT",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ skills }),
                });
                setBusy(false);
                if (!response.ok) {
                  setError("Could not save skills.");
                  return;
                }
                router.push("/onboarding/assessment");
              }}
            >
              {busy ? "Saving…" : "Save and continue"}
            </Button>
          </div>
        </>
      ) : (
        <p>Loading…</p>
      )}
    </Card>
  );
}
