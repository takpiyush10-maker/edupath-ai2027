"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Field, Input } from "@/components/ui";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <Card title="Create your account">
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const password = String(data.get("password"));
            if (password.length < 8) {
              setError("Password needs at least 8 characters.");
              return;
            }
            setBusy(true);
            setError(null);
            const response = await fetch("/api/auth", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                action: "signup",
                email: String(data.get("email")),
                name: String(data.get("name")),
                password,
              }),
            });
            const body = await response.json().catch(() => null);
            setBusy(false);
            if (!response.ok) {
              setError(body?.error ?? "Signup failed.");
              return;
            }
            router.push("/onboarding/profile");
          }}
        >
          <Field label="Name">
            <Input name="name" required maxLength={120} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" required maxLength={200} />
          </Field>
          <Field label="Password (8+ characters)">
            <Input name="password" type="password" required minLength={8} />
          </Field>
          {error ? <p role="alert">{error}</p> : null}
          <Button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Sign up"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Already registered?{" "}
          <Link href="/login" className="underline">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
