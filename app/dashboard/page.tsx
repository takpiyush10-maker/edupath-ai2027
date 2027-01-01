"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card, EmptyState } from "@/components/ui";
import { ProgressRing } from "@/components/progress-ring";

interface Summary {
  profile: { careerKeys: string[]; fieldOfStudy: string } | null;
  skillCount: number;
  assessedCount: number;
  gaps: { name: string; status: string }[];
  roadmap: {
    id: string;
    careerKey: string;
    version: number;
    source: string;
    done: number;
    total: number;
    percent: number;
  } | null;
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/dashboard");
      if (response.status === 401) {
        setError("Please log in first.");
        return;
      }
      setSummary(await response.json());
    })();
  }, []);

  if (error) return <EmptyState text={error} />;
  if (!summary) return <p className="p-12">Loading…</p>;

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-6 py-12 md:grid-cols-2">
      <Card title="Your plan">
        {summary.roadmap ? (
          <div className="flex items-center gap-6">
            <ProgressRing percent={summary.roadmap.percent} />
            <div>
              <p>
                Roadmap v{summary.roadmap.version} (
                {summary.roadmap.source === "local" ? "local planner" : "Bedrock"}
                )
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {summary.roadmap.done} of {summary.roadmap.total} steps done.
              </p>
              <Link href="/dashboard/roadmap" className="mt-2 inline-block underline">
                Open roadmap
              </Link>
            </div>
          </div>
        ) : (
          <EmptyState text="No roadmap yet. Finish onboarding, then generate one." />
        )}
      </Card>

      <Card title="Skills">
        <p>{summary.skillCount} skills stored.</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {summary.assessedCount} checked by the quiz.
        </p>
        {summary.gaps.length > 0 ? (
          <p className="mt-4 flex flex-wrap gap-2">
            {summary.gaps.slice(0, 8).map((gap) => (
              <Badge key={gap.name}>
                {gap.name}: {gap.status}
              </Badge>
            ))}
          </p>
        ) : null}
        <Link href="/onboarding/skills" className="mt-4 inline-block underline">
          Update skills
        </Link>
      </Card>

      <Card title="Career goals">
        {summary.profile?.careerKeys?.length ? (
          <p className="flex flex-wrap gap-2">
            {summary.profile.careerKeys.map((key) => (
              <Badge key={key}>{key}</Badge>
            ))}
          </p>
        ) : (
          <EmptyState text="No career picked yet." />
        )}
      </Card>

      <Card title="Next actions">
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/dashboard/gaps" className="underline">
              Review skill gaps
            </Link>
          </li>
          <li>
            <Link href="/dashboard/progress" className="underline">
              Track progress
            </Link>
          </li>
          <li>
            <Link href="/assistant" className="underline">
              Ask the career assistant
            </Link>
          </li>
          <li>
            <Link href="/documents" className="underline">
              Manage documents
            </Link>
          </li>
        </ul>
      </Card>
    </div>
  );
}
