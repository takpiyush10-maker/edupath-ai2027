"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, Field, Input, Select } from "@/components/ui";

export default function ProfilePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [careerKeys, setCareerKeys] = useState<string[]>([]);
  const [initial, setInitial] = useState({
    educationLevel: "",
    fieldOfStudy: "",
  });

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/profile");
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (response.ok) {
        const body = await response.json();
        if (body.profile) {
          setInitial({
            educationLevel: body.profile.educationLevel ?? "",
            fieldOfStudy: body.profile.fieldOfStudy ?? "",
          });
          setCareerKeys(body.profile.careerKeys ?? []);
        }
      }
      setLoading(false);
    })();
  }, [router]);

  if (loading) return <p className="p-8 text-center text-sm">Loading…</p>;

  return (
    <Card title="Your background">
      <form
        className="space-y-5"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          const data = new FormData(event.currentTarget);
          const response = await fetch("/api/profile", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              profile: {
                educationLevel: String(data.get("educationLevel")),
                fieldOfStudy: String(data.get("fieldOfStudy")),
              },
              careers: { careerKeys },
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
          router.push("/onboarding/career");
        }}
      >
        <Field label="Education level">
          <Select
            name="educationLevel"
            defaultValue={initial.educationLevel}
            required
          >
            <option value="">Choose one</option>
            <option value="high_school">High school</option>
            <option value="under_grad">Undergraduate</option>
            <option value="post_grad">Postgraduate</option>
            <option value="other">Other</option>
          </Select>
        </Field>
        <Field label="Field of study">
          <Input
            name="fieldOfStudy"
            defaultValue={initial.fieldOfStudy}
            required
            maxLength={120}
            placeholder="e.g. Computer Science"
          />
        </Field>
        {error ? (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save and continue →"}
        </Button>
      </form>
    </Card>
  );
}
