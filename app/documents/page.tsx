"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, EmptyState } from "@/components/ui";

export default function DocumentsPage() {
  const router = useRouter();
  const [state, setState] = useState<{ enabled: boolean } | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/documents");
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        setState({ enabled: false });
        return;
      }
      const body = await response.json();
      setState({ enabled: Boolean(body.s3Enabled) });
    })();
  }, [router]);

  if (!state) return <p style={{ padding: "3rem", textAlign: "center" }}>Loading…</p>;

  return (
    <div style={{ maxWidth: "680px", margin: "0 auto", padding: "3rem 1.5rem" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "1.5rem" }}>Your documents</h1>
      <Card title="Uploads">
        {state.enabled ? (
          <p>Upload form appears here once S3 is live.</p>
        ) : (
          <>
            <EmptyState text="Uploads stay closed until the S3 integration is approved." />
            <p style={{ marginTop: "1rem", fontSize: "0.85rem", color: "var(--fg-muted)" }}>
              Resumes and certificates will go to private Amazon S3 storage.
              Only you will see your files. PDF, PNG, JPG, up to 10 MB.
            </p>
            <div style={{ marginTop: "1rem" }}>
              <Button disabled>Upload a document</Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
