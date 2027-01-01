"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { CareerTemplate } from "@/types";
import { Badge, Button, Card } from "@/components/ui";

export default function CareerPage() {
  const router = useRouter();
  const [careers, setCareers] = useState<CareerTemplate[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      const [careerResponse, profileResponse] = await Promise.all([
        fetch("/api/careers"),
        fetch("/api/profile"),
      ]);
      const careerBody = await careerResponse.json();
      setCareers(careerBody.careers ?? []);
      if (profileResponse.ok) {
        const profileBody = await profileResponse.json();
        setPicked(profileBody.profile?.careerKeys ?? []);
      }
    })();
  }, []);

  function toggle(careerKey: string) {
    setPicked((prev) =>
      prev.includes(careerKey)
        ? prev.filter((key) => key !== careerKey)
        : prev.length >= 3
          ? prev
          : [...prev, careerKey]
    );
  }

  return (
    <Card title="Pick up to 3 target careers">
      <ul className="space-y-3">
        {careers.map((career) => (
          <li key={career.careerKey}>
            <label className="flex items-start gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <input
                type="checkbox"
                checked={picked.includes(career.careerKey)}
                onChange={() => toggle(career.careerKey)}
                className="mt-1"
              />
              <span>
                <span className="font-medium">{career.title}</span>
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
      {error ? <p role="alert">{error}</p> : null}
      <div className="mt-6">
        <Button
          disabled={busy || picked.length === 0}
          onClick={async () => {
            setBusy(true);
            setError(null);
            const current = await (await fetch("/api/profile")).json();
            const response = await fetch("/api/profile", {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                profile: {
                  educationLevel:
                    current.profile?.educationLevel ?? "other",
                  fieldOfStudy: current.profile?.fieldOfStudy ?? "unset",
                },
                careers: { careerKeys: picked },
              }),
            });
            setBusy(false);
            if (!response.ok) {
              setError("Could not save careers.");
              return;
            }
            router.push("/onboarding/skills");
          }}
        >
          {busy ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </Card>
  );
}
