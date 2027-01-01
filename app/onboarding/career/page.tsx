"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { CareerTemplate } from "@/types";
import { Badge, Button, Card } from "@/components/ui";

export default function CareerPage() {
  const router = useRouter();
  const [careers, setCareers] = useState<CareerTemplate[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [profile, setProfile] = useState<{
    educationLevel: string;
    fieldOfStudy: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const [careerResponse, profileResponse] = await Promise.all([
        fetch("/api/careers"),
        fetch("/api/profile"),
      ]);
      if (profileResponse.status === 401) {
        router.replace("/login");
        return;
      }
      const careerBody = await careerResponse.json();
      setCareers(careerBody.careers ?? []);
      if (profileResponse.ok) {
        const profileBody = await profileResponse.json();
        setPicked(profileBody.profile?.careerKeys ?? []);
        setProfile({
          educationLevel: profileBody.profile?.educationLevel ?? "other",
          fieldOfStudy: profileBody.profile?.fieldOfStudy ?? "unset",
        });
      }
      setLoading(false);
    })();
  }, [router]);

  function toggle(careerKey: string) {
    setPicked((prev) =>
      prev.includes(careerKey)
        ? prev.filter((key) => key !== careerKey)
        : prev.length >= 3
          ? prev
          : [...prev, careerKey]
    );
  }

  if (loading) return <p className="p-8 text-center text-sm">Loading…</p>;

  return (
    <Card title="Pick up to 3 target careers">
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        Choose the career you want. We find your skill gaps for it.
      </p>
      <ul className="space-y-3">
        {careers.map((career) => (
          <li key={career.careerKey}>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                picked.includes(career.careerKey)
                  ? "border-foreground bg-zinc-50 dark:bg-zinc-900"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <input
                type="checkbox"
                checked={picked.includes(career.careerKey)}
                onChange={() => toggle(career.careerKey)}
                className="mt-1"
              />
              <span>
                <span className="font-semibold">{career.title}</span>
                <span className="mt-2 flex flex-wrap gap-2">
                  {career.requiredSkills.map((skill) => (
                    <Badge key={skill.name}>{skill.name}</Badge>
                  ))}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {error ? (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : null}
      <div className="mt-6">
        <Button
          disabled={busy || picked.length === 0}
          onClick={async () => {
            setBusy(true);
            setError(null);
            const response = await fetch("/api/profile", {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                profile: {
                  educationLevel: profile?.educationLevel ?? "other",
                  fieldOfStudy: profile?.fieldOfStudy ?? "unset",
                },
                careers: { careerKeys: picked },
              }),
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
            router.push("/onboarding/skills");
          }}
        >
          {busy ? "Saving…" : `Save and continue →`}
        </Button>
      </div>
    </Card>
  );
}
