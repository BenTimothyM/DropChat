/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

"use client";

import type { ConnectionStatus, Peer } from "@/lib/types";
import { DesktopIcon, MobileIcon } from "@/components/Icons";

interface RadarProps {
  peers: Peer[];
  status: ConnectionStatus;
  onSelect: (peer: Peer) => void;
}

export default function Radar({ peers, status, onSelect }: RadarProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 py-8 sm:px-6">
      <div className="relative flex aspect-square w-full max-w-sm items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-[var(--border)]" />
        <span className="absolute inset-[15%] rounded-full border border-[var(--border)]" />
        <span className="absolute inset-[30%] rounded-full border border-[var(--border)]" />
        <span
          className={`absolute inset-0 rounded-full ${
            status === "online" ? "animate-ping opacity-10" : "opacity-0"
          } bg-[var(--fg)]`}
        />
        <span className="relative flex h-3 w-3 rounded-full bg-[var(--fg)]" />

        {peers.map((peer, i) => {
          const angle = (i / Math.max(peers.length, 1)) * Math.PI * 2 - Math.PI / 2;
          const radius = 42;
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          return (
            <button
              key={peer.id}
              type="button"
              onClick={() => onSelect(peer)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="glass absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl px-3 py-2 transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              {peer.deviceType === "mobile" ? (
                <MobileIcon className="h-4 w-4" />
              ) : (
                <DesktopIcon className="h-4 w-4" />
              )}
              <span className="max-w-[7rem] truncate text-[11px] font-medium">
                {peer.alias}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 w-full max-w-sm">
        {peers.length === 0 ? (
          <p className="text-center text-sm text-[var(--muted)]">
            {status === "online"
              ? "Open DropChat on another device on this Wi-Fi to see it here."
              : status === "error"
                ? "Could not reach the signaling server. Check your environment variables."
                : "Looking for devices on your network…"}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {peers.map((peer) => (
              <li key={peer.id}>
                <button
                  type="button"
                  onClick={() => onSelect(peer)}
                  className="glass flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition active:scale-[0.99]"
                >
                  <span className="flex items-center gap-3">
                    {peer.deviceType === "mobile" ? (
                      <MobileIcon className="h-4 w-4" />
                    ) : (
                      <DesktopIcon className="h-4 w-4" />
                    )}
                    <span className="text-sm font-medium">{peer.alias}</span>
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">Connect</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
