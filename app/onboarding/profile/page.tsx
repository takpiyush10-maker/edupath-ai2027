"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, Field, Input, Select } from "@/components/ui";

export default function ProfilePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [initial, setInitial] = useState({
    educationLevel: "",
    fieldOfStudy: "",
  });

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/profile");
      if (!response.ok) return;
      const body = await response.json();
      if (body.profile) {
        setInitial({
          educationLevel: body.profile.educationLevel ?? "",
          fieldOfStudy: body.profile.fieldOfStudy ?? "",
        });
      }
    })();
  }, []);

  return (
    <Card title="Your background">
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          const data = new FormData(event.currentTarget);
          const current = await (await fetch("/api/profile")).json();
          const response = await fetch("/api/profile", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              profile: {
                educationLevel: String(data.get("educationLevel")),
                fieldOfStudy: String(data.get("fieldOfStudy")),
              },
              careers: {
                careerKeys: current.profile?.careerKeys ?? [],
              },
            }),
          });
          setBusy(false);
          if (!response.ok) {
            setError("Could not save. Are you logged in?");
            return;
          }
          setSaved(true);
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
          />
        </Field>
        {error ? <p role="alert">{error}</p> : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : saved ? "Saved — continue" : "Save and continue"}
        </Button>
      </form>
    </Card>
  );
}
