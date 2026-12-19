"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";
import type { Message } from "@/lib/types";
import { deleteMessageAction, markMessageReadAction } from "@/app/admin/actions";

export function MessagesManager({ messages }: { messages: Message[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toggleRead = (msg: Message) => {
    startTransition(async () => {
      await markMessageReadAction(msg.id, !msg.isRead);
      router.refresh();
    });
  };

  const remove = (id: string) => {
    startTransition(async () => {
      await deleteMessageAction(id);
      router.refresh();
    });
  };

  if (messages.length === 0) {
    return (
      <div className="hw-well p-8 text-center font-mono text-xs text-[var(--ink-muted)]">
        No client inquiries yet. Submissions from the public contact form land here.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg) => (
        <article
          key={msg.id}
          className="hw-card space-y-3 p-5"
          style={{
            borderColor: msg.isRead ? "var(--border)" : "var(--primary)",
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-[var(--ink)]">{msg.senderName}</h2>
                {!msg.isRead && (
                  <span className="border border-[var(--border)] bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--accent-ink)]">
                    NEW
                  </span>
                )}
              </div>
              <p className="font-mono text-xs text-[var(--ink-muted)]">
                <a href={`mailto:${msg.senderEmail}`} className="underline">
                  {msg.senderEmail}
                </a>
                {msg.budgetRange ? ` · ${msg.budgetRange}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => toggleRead(msg)}
                className="hw-btn hw-btn-surface h-8 px-2.5 text-[10px]"
              >
                <Check className="h-3 w-3" />
                <span>{msg.isRead ? "Mark New" : "Mark Read"}</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => remove(msg.id)}
                className="hw-btn hw-btn-surface h-8 w-8 p-0"
                aria-label="Delete message"
              >
                <Trash2 className="h-3.5 w-3.5 text-[var(--status-booked)]" />
              </button>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[var(--ink)]">{msg.brief}</p>
        </article>
      ))}
    </div>
  );
}
