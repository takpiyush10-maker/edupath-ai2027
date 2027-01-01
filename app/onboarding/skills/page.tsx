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
  }, [router]);

  return (
    <Card title="Your current skills">
      {loaded ? (
        <>
          <SkillPicker skills={skills} onChange={setSkills} />
          {error ? (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {error}
            </p>
          ) : null}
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
        <p className="p-4 text-sm">Loading…</p>
      )}
    </Card>
  );
}
