"use client";

import { useEffect, useState } from "react";
import { Button, Card, EmptyState } from "@/components/ui";

export default function DocumentsPage() {
  const [state, setState] = useState<{ enabled: boolean } | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/documents");
      if (!response.ok) {
        setState({ enabled: false });
        return;
      }
      const body = await response.json();
      setState({ enabled: Boolean(body.s3Enabled) });
    })();
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Your documents</h1>
      <Card title="Uploads">
        {state?.enabled ? (
          <p>Upload form appears here once S3 is live.</p>
        ) : (
          <>
            <EmptyState text="Uploads stay closed until the S3 integration is approved." />
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
              Resumes and certificates will go to private Amazon S3 storage.
              Only you will see your files. PDF, PNG, JPG, up to 10 MB.
            </p>
            <div className="mt-4">
              <Button disabled>Upload a document</Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
