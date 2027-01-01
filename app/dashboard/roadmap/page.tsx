"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import type { RoadmapStep } from "@/types";

interface RoadmapData {
  roadmap: {
    id: string;
    careerKey: string;
    version: number;
    source: string;
    steps: RoadmapStep[];
  } | null;
  history: { id: string; version: number; source: string }[];
}

const STATUS_FLOW: Record<RoadmapStep["status"], RoadmapStep["status"]> = {
  todo: "doing",
  doing: "done",
  done: "todo",
};

async function fetchRoadmap(): Promise<RoadmapData | null> {
  const response = await fetch("/api/roadmap");
  if (!response.ok) return null;
  return (await response.json()) as RoadmapData;
}

export default function RoadmapPage() {
  const [data, setData] = useState<RoadmapData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      const loaded = await fetchRoadmap();
      if (loaded === null) {
        setError("Please log in first.");
        return;
      }
      setData(loaded);
    })();
  }, []);

  async function reload() {
    const loaded = await fetchRoadmap();
    if (loaded !== null) setData(loaded);
  }

  async function regenerate() {
    setBusy(true);
    setError(null);
    const response = await fetch("/api/roadmap", { method: "POST" });
    setBusy(false);
    if (!response.ok) setError("Could not generate a roadmap.");
    await reload();
  }

  async function advance(step: RoadmapStep) {
    if (!data?.roadmap) return;
    const next = STATUS_FLOW[step.status];
    await fetch("/api/roadmap", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        roadmapId: data.roadmap.id,
        stepNo: step.stepNo,
        status: next,
      }),
    });
    await reload();
  }

  if (error) return <EmptyState text={error} />;
  if (!data) return <p className="p-12">Loading…</p>;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your roadmap</h1>
        <Button onClick={regenerate} disabled={busy}>
          {busy ? "Working…" : "Regenerate"}
        </Button>
      </div>

      {data.history.length > 1 ? (
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          {data.history.length} versions kept. Older ones stay stored.
        </p>
      ) : null}

      {data.roadmap ? (
        <ol className="space-y-3">
          {data.roadmap.steps.map((step) => (
            <li key={step.stepNo}>
              <Card>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold">
                    {step.stepNo}. {step.title}
                  </span>
                  <Badge>{step.kind}</Badge>
                  <Badge>{step.status}</Badge>
                </div>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {step.detail.description}
                  {step.detail.estimateWeeks
                    ? ` About ${step.detail.estimateWeeks} week(s).`
                    : ""}
                </p>
                <div className="mt-3">
                  <Button onClick={() => void advance(step)}>
                    Mark as {STATUS_FLOW[step.status]}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState text="No roadmap yet. Regenerate after finishing onboarding." />
      )}
    </div>
  );
}
