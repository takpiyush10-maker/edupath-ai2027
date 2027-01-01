"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export function ChatBox({
  messages,
  onSend,
}: {
  messages: ChatMessage[];
  onSend: (text: string) => Promise<string>;
}) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<ChatMessage[]>(messages);

  async function send() {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    setBusy(true);
    setLog((prev) => [...prev, { role: "user", text }]);
    const reply = await onSend(text);
    setLog((prev) => [...prev, { role: "assistant", text: reply }]);
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3" aria-live="polite">
        {log.map((message, index) => (
          <li
            key={index}
            className={`max-w-[80%] rounded-xl p-3 text-sm ${
              message.role === "user"
                ? "ml-auto bg-foreground text-background"
                : "bg-zinc-100 dark:bg-zinc-900"
            }`}
          >
            {message.text}
          </li>
        ))}
        {busy ? (
          <li className="text-sm text-zinc-500">Thinking…</li>
        ) : null}
      </ul>

      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <Input
          value={draft}
          maxLength={2000}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Your message"
        />
        <Button type="submit" disabled={busy}>
          Send
        </Button>
      </form>
    </div>
  );
}
