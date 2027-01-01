"use client";

import { useEffect, useState } from "react";
import { Card, EmptyState } from "@/components/ui";
import { ProgressRing } from "@/components/progress-ring";
import type { RoadmapStep } from "@/types";

interface RoadmapData {
  roadmap: {
    id: string;
    version: number;
    steps: RoadmapStep[];
  } | null;
}

export default function ProgressPage() {
  const [data, setData] = useState<RoadmapData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/roadmap");
      if (!response.ok) {
        setError("Please log in first.");
        return;
      }
      setData(await response.json());
    })();
  }, []);

  if (error) return <EmptyState text={error} />;
  if (!data) return <p className="p-12">Loading…</p>;

  const steps = data.roadmap?.steps ?? [];
  const done = steps.filter((s) => s.status === "done").length;
  const percent = steps.length > 0 ? (done / steps.length) * 100 : 0;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Progress</h1>
      {steps.length === 0 ? (
        <EmptyState text="Nothing to track yet." />
      ) : (
        <Card>
          <div className="flex items-center gap-6">
            <ProgressRing percent={percent} />
            <div>
              <p>
                {done} of {steps.length} steps done.
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Roadmap version {data.roadmap?.version}.
              </p>
            </div>
          </div>
          <ul className="mt-6 space-y-1 text-sm">
            {steps.map((step) => (
              <li key={step.stepNo}>
                {step.status === "done" ? "✅" : step.status === "doing" ? "▶" : "•"}{" "}
                {step.stepNo}. {step.title}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
