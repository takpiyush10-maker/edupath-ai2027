"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";

interface Question {
  skillName: string;
  id: string;
  prompt: string;
  options: string[];
}

export default function AssessmentPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/assessment");
      if (!response.ok) {
        setError("Add skills first, then come back.");
        return;
      }
      const body = await response.json();
      setQuestions(body.questions ?? []);
    })();
  }, []);

  return (
    <Card title="Skill check">
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Pick the most honest answer for each question.
      </p>
      <form
        className="space-y-6"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          const response = await fetch("/api/assessment", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              answers: questions.map((question) => ({
                skillName: question.skillName,
                questionId: question.id,
                choiceIndex: answers[question.id] ?? 0,
              })),
            }),
          });
          setBusy(false);
          if (!response.ok) {
            setError("Could not submit the quiz.");
            return;
          }
          router.push("/dashboard");
        }}
      >
        {questions.map((question) => (
          <fieldset key={question.id} className="space-y-2">
            <legend className="text-sm font-semibold">
              {question.prompt}
            </legend>
            {question.options.map((option, index) => (
              <label key={index} className="block text-sm">
                <input
                  type="radio"
                  name={question.id}
                  checked={(answers[question.id] ?? -1) === index}
                  onChange={() =>
                    setAnswers((prev) => ({ ...prev, [question.id]: index }))
                  }
                  className="mr-2"
                />
                {option}
              </label>
            ))}
          </fieldset>
        ))}
        {error ? <p role="alert">{error}</p> : null}
        <Button type="submit" disabled={busy || questions.length === 0}>
          {busy ? "Checking…" : "Submit answers"}
        </Button>
      </form>
    </Card>
  );
}
