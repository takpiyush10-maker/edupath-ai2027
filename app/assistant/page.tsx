"use client";

import { ChatBox } from "@/components/chat-box";
import { Card } from "@/components/ui";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="mb-6 text-2xl font-semibold">Career assistant</h1>
      <Card>
        <ChatBox
          messages={[
            {
              role: "assistant",
              text: "Ask me about your skills, gaps, or career plan.",
            },
          ]}
          onSend={async (text) => {
            const response = await fetch("/api/assistant", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ message: text }),
            });
            const body = await response.json().catch(() => null);
            return body?.reply ?? "Something went wrong. Try again.";
          }}
        />
        <p className="mt-4 text-xs text-zinc-500">
          Runs on your own gap data. Bedrock answers arrive with Phase 5.
        </p>
      </Card>
    </div>
  );
}
