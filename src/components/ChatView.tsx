/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, LockIcon, SendIcon } from "@/components/Icons";
import type { ChatSession } from "@/lib/types";

interface ChatViewProps {
  session: ChatSession;
  onSend: (text: string) => void;
  onDisconnect: () => void;
}

export default function ChatView({ session, onSend, onDisconnect }: ChatViewProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const live = session.channelOpen && session.encryptionReady;
  const canSend = live && draft.trim().length > 0;

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [session.messages.length]);

  const submit = () => {
    if (!canSend) return;
    onSend(draft.trim());
    setDraft("");
  };

  const statusText = session.channelOpen
    ? session.encryptionReady
      ? "Direct P2P channel open"
      : "Establishing encryption"
    : session.status === "failed"
      ? "Connection failed. Try again from the radar."
      : "Connecting directly";

  return (
    <div className="flex min-h-0 flex-1 justify-center sm:p-6">
      <section className="glass-panel flex min-h-0 w-full max-w-3xl flex-col overflow-hidden sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-[11px] text-[var(--muted)]">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--fg)] ${
                live ? "" : "animate-pulse opacity-40"
              }`}
            />
            <span className="truncate">{statusText}</span>
          </div>
          <button
            type="button"
            onClick={onDisconnect}
            className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--glass-strong)] px-3 py-1 text-[11px] font-medium transition active:scale-95"
          >
            End
          </button>
        </div>

        <div
          ref={scrollRef}
          className="chat-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-5 sm:px-6"
        >
          {session.messages.length === 0 ? (
            <EmptyState />
          ) : (
            session.messages.map((m) => (
              <MessageBubble key={m.id} mine={m.from === "me"} text={m.text} time={m.time} />
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-5 sm:pb-5"
        >
          <div className="glass-composer flex items-end gap-2 rounded-[1.75rem] py-1.5 pl-4 pr-1.5">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={1}
              maxLength={4000}
              placeholder={live ? "Message" : "Waiting for secure channel"}
              disabled={!session.channelOpen}
              aria-label="Message"
              className="max-h-32 min-h-[2.25rem] flex-1 resize-none bg-transparent py-2 text-[15px] leading-snug outline-none placeholder:text-[var(--muted)] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fg)] text-[var(--bg)] transition active:scale-95 disabled:opacity-25"
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="my-auto flex flex-col items-center gap-3 px-6 text-center">
      <span className="glass-strong flex h-12 w-12 items-center justify-center rounded-2xl">
        <LockIcon className="h-5 w-5" />
      </span>
      <p className="text-sm font-medium">Private by design</p>
      <p className="max-w-xs text-xs leading-relaxed text-[var(--muted)]">
        Messages travel directly between your devices and live only in this tab&apos;s memory.
      </p>
    </div>
  );
}

function formatTime(time: number) {
  return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function MessageBubble({ mine, text, time }: { mine: boolean; text: string; time: number }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className={`group flex items-center gap-2 ${mine ? "flex-row-reverse" : ""}`}>
      <div
        className={`max-w-[82%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed [overflow-wrap:anywhere] sm:max-w-[70%] ${
          mine
            ? "rounded-br-md bg-[var(--bubble-me)] text-[var(--bubble-me-fg)]"
            : "rounded-bl-md border border-[var(--border)] bg-[var(--bubble-peer)] backdrop-blur-md"
        }`}
      >
        <p className="whitespace-pre-wrap">{text}</p>
        <p className={`mt-1 text-[10px] opacity-50 ${mine ? "text-left" : "text-right"}`}>
          {formatTime(time)}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy message"
        className="glass flex h-7 w-7 shrink-0 items-center justify-center rounded-full opacity-60 transition hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
      >
        {copied ? <CheckIcon className="h-3 w-3" /> : <CopyIcon className="h-3 w-3" />}
      </button>
    </div>
  );
}
