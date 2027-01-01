"use client";

import { useEffect, useState } from "react";
import { Badge, Card, EmptyState } from "@/components/ui";
import type { SkillGap } from "@/types";

export default function GapsPage() {
  const [gaps, setGaps] = useState<SkillGap[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/gaps");
      if (!response.ok) {
        setError("Finish onboarding first.");
        return;
      }
      const body = await response.json();
      setGaps(body.gaps ?? []);
    })();
  }, []);

  if (error) return <EmptyState text={error} />;
  if (!gaps) return <p className="p-12">Loading…</p>;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Your skill gaps</h1>
      {gaps.length === 0 ? (
        <EmptyState text="No gaps found. Either you are ready, or onboarding is incomplete." />
      ) : (
        <ul className="space-y-3">
          {gaps.map((gap) => (
            <li key={gap.name}>
              <Card>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold">{gap.name}</span>
                  <Badge>{gap.status}</Badge>
                  <Badge>{gap.category}</Badge>
                </div>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  You are at level {gap.currentLevel}; this career needs level{" "}
                  {gap.requiredLevel}.
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
