"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Field, Input } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <Card title="Log in">
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError(null);
            const data = new FormData(event.currentTarget);
            const response = await fetch("/api/auth", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                action: "login",
                email: String(data.get("email")),
                password: String(data.get("password")),
              }),
            });
            const body = await response.json().catch(() => null);
            setBusy(false);
            if (!response.ok) {
              setError(body?.error ?? "Login failed.");
              return;
            }
            router.push("/dashboard");
          }}
        >
          <Field label="Email">
            <Input name="email" type="email" required maxLength={200} />
          </Field>
          <Field label="Password">
            <Input name="password" type="password" required maxLength={200} />
          </Field>
          {error ? <p role="alert">{error}</p> : null}
          <Button type="submit" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          New here?{" "}
          <Link href="/signup" className="underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
