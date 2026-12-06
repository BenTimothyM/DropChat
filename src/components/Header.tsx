/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

"use client";

import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { ArrowLeftIcon, LockIcon, PencilIcon } from "@/components/Icons";
import type { ChatSession, ConnectionStatus, Peer } from "@/lib/types";

interface HeaderProps {
  connectionStatus: ConnectionStatus;
  localAlias: string;
  onRenameAlias: (alias: string) => void;
  activePeer: Peer | null;
  session: ChatSession | undefined;
  onBack: () => void;
}

export default function Header({
  connectionStatus,
  localAlias,
  onRenameAlias,
  activePeer,
  session,
  onBack,
}: HeaderProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(localAlias);

  const commitAlias = () => {
    const trimmed = draft.trim().slice(0, 24);
    if (trimmed) onRenameAlias(trimmed);
    else setDraft(localAlias);
    setEditing(false);
  };

  const inChat = Boolean(activePeer && session);

  return (
    <header className="glass-strong sticky top-0 z-30 flex items-center justify-between gap-3 border-x-0 border-t-0 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {activePeer ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to radar"
            className="glass flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-95"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
        ) : null}

        {inChat && activePeer && session ? (
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fg)] text-xs font-semibold text-[var(--bg)]">
              {activePeer.alias.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight">{activePeer.alias}</p>
              <EncryptionBadge ready={session.encryptionReady} code={session.verificationCode} />
            </div>
          </div>
        ) : (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {editing ? (
                <input
                  autoFocus
                  value={draft}
                  maxLength={24}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitAlias}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitAlias();
                    if (e.key === "Escape") {
                      setDraft(localAlias);
                      setEditing(false);
                    }
                  }}
                  className="w-40 rounded-lg bg-transparent px-2 py-1 text-sm font-semibold outline-none ring-1 ring-[var(--border)]"
                  aria-label="Edit your alias"
                />
              ) : (
                <>
                  <p className="truncate text-sm font-semibold tracking-tight">{localAlias}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(localAlias);
                      setEditing(true);
                    }}
                    aria-label="Rename your device"
                    className="flex h-6 w-6 items-center justify-center rounded-full opacity-60 transition hover:opacity-100"
                  >
                    <PencilIcon className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>
            <StatusLine status={connectionStatus} />
          </div>
        )}
      </div>

      <ThemeToggle />
    </header>
  );
}

function StatusLine({ status }: { status: ConnectionStatus }) {
  const label: Record<ConnectionStatus, string> = {
    connecting: "Connecting to network",
    online: "Visible on local network",
    offline: "Offline",
    error: "Signaling unavailable",
  };
  return (
    <p className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
      <span
        className={`inline-block h-1.5 w-1.5 rounded-full ${
          status === "online" ? "bg-[var(--fg)]" : "bg-[var(--muted)]"
        } ${status === "connecting" ? "animate-pulse" : ""}`}
      />
      {label[status]}
    </p>
  );
}

function EncryptionBadge({ ready, code }: { ready: boolean; code: string | null }) {
  return (
    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
      <LockIcon className={`h-3 w-3 shrink-0 ${ready ? "" : "opacity-40"}`} />
      <span className={`truncate ${ready ? "" : "opacity-40"}`}>E2EE • AES-256-GCM + WebRTC</span>
      {code ? (
        <span className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--glass-strong)] px-1.5 py-px font-mono text-[10px] font-semibold tracking-widest text-[var(--fg)]">
          {code}
        </span>
      ) : null}
    </div>
  );
}
