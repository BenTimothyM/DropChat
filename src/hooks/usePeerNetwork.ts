/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import {
  decryptMessage,
  deriveSharedKey,
  deriveVerificationCode,
  encryptMessage,
  exportPublicKey,
  generateKeyPair,
  importPublicKey,
} from "@/lib/crypto";
import {
  detectDeviceType,
  loadOrCreateAlias,
  loadOrCreateDeviceId,
  saveAlias,
} from "@/lib/identity";
import type {
  ChatMessage,
  ChatSession,
  ConnectionStatus,
  LocalIdentity,
  Peer,
  SignalPayload,
} from "@/lib/types";

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  // Host candidates on the LAN are preferred; STUN is only a fallback.
};

/** Per-peer internal state, kept out of React state for performance. */
interface PeerConnection {
  pc: RTCPeerConnection;
  channel: RTCDataChannel | null;
  sharedKey: CryptoKey | null;
  pendingIce: RTCIceCandidateInit[];
  remoteDescriptionSet: boolean;
}

interface PresenceState {
  id: string;
  alias: string;
  deviceType: "mobile" | "desktop";
}

/** Plaintext handshake frame sent over the DataChannel to exchange ECDH public keys. */
interface KeyExchangeFrame {
  kind: "e2ee-pubkey";
  jwk: JsonWebKey;
}

function isKeyExchangeFrame(value: unknown): value is KeyExchangeFrame {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as KeyExchangeFrame).kind === "e2ee-pubkey" &&
    typeof (value as KeyExchangeFrame).jwk === "object"
  );
}

function isEnvelope(value: unknown): value is { iv: string; ciphertext: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { iv?: unknown }).iv === "string" &&
    typeof (value as { ciphertext?: unknown }).ciphertext === "string"
  );
}

/**
 * Orchestrates discovery (Supabase Presence), signaling (Supabase Broadcast),
 * WebRTC DataChannels, and E2EE. Chat data never touches the server.
 */
export function usePeerNetwork() {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [peers, setPeers] = useState<Peer[]>([]);
  const [sessions, setSessions] = useState<Record<string, ChatSession>>({});
  const [alias, setAlias] = useState<string>("Silent Owl");
  const [localId, setLocalId] = useState<string>("");

  const channelRef = useRef<RealtimeChannel | null>(null);
  const connectionsRef = useRef<Map<string, PeerConnection>>(new Map());
  const keyPairRef = useRef<CryptoKeyPair | null>(null);
  const localIdRef = useRef<string>("");
  const aliasRef = useRef<string>("");
  const deviceTypeRef = useRef<"mobile" | "desktop">("desktop");

  // Stable function refs so WebRTC/Realtime callbacks always call the latest version.
  const handleSignalRef = useRef<(payload: SignalPayload) => Promise<void>>(async () => {});
  const attachChannelRef = useRef<(remoteId: string, channel: RTCDataChannel) => void>(() => {});

  const updateSession = useCallback((peerId: string, patch: Partial<ChatSession>) => {
    setSessions((prev) => {
      const current: ChatSession = prev[peerId] ?? {
        peerId,
        status: "idle",
        channelOpen: false,
        encryptionReady: false,
        verificationCode: null,
        messages: [],
      };
      return { ...prev, [peerId]: { ...current, ...patch } };
    });
  }, []);

  const appendMessage = useCallback((peerId: string, message: ChatMessage) => {
    setSessions((prev) => {
      const current = prev[peerId];
      if (!current) return prev;
      return {
        ...prev,
        [peerId]: { ...current, messages: [...current.messages, message] },
      };
    });
  }, []);

  const sendSignal = useCallback((payload: SignalPayload) => {
    channelRef.current?.send({
      type: "broadcast",
      event: "signal",
      payload,
    });
  }, []);

  /** Sends our public key over the DataChannel. The private key never leaves the device. */
  const beginKeyExchange = useCallback(async (remoteId: string) => {
    const entry = connectionsRef.current.get(remoteId);
    if (!entry?.channel || !keyPairRef.current) return;
    const jwk = await exportPublicKey(keyPairRef.current.publicKey);
    const frame: KeyExchangeFrame = { kind: "e2ee-pubkey", jwk };
    entry.channel.send(JSON.stringify(frame));
  }, []);

  /** Derives the shared AES-GCM key once the peer's public key arrives. */
  const completeKeyExchange = useCallback(
    async (remoteId: string, peerJwk: JsonWebKey) => {
      const entry = connectionsRef.current.get(remoteId);
      if (!entry || !keyPairRef.current || entry.sharedKey) return;
      try {
        const peerPub = await importPublicKey(peerJwk);
        const shared = await deriveSharedKey(keyPairRef.current.privateKey, peerPub);
        entry.sharedKey = shared;
        const code = await deriveVerificationCode(shared);
        updateSession(remoteId, { encryptionReady: true, verificationCode: code });
      } catch {
        updateSession(remoteId, { status: "failed", encryptionReady: false });
      }
    },
    [updateSession]
  );

  /** Creates or returns the RTCPeerConnection for a remote peer. */
  const getOrCreatePC = useCallback(
    (remoteId: string): PeerConnection => {
      const existing = connectionsRef.current.get(remoteId);
      if (existing) return existing;

      const pc = new RTCPeerConnection(RTC_CONFIG);
      const entry: PeerConnection = {
        pc,
        channel: null,
        sharedKey: null,
        pendingIce: [],
        remoteDescriptionSet: false,
      };
      connectionsRef.current.set(remoteId, entry);

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSignal({
            type: "ice",
            from: localIdRef.current,
            to: remoteId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed" || pc.connectionState === "closed") {
          updateSession(remoteId, { status: "failed", channelOpen: false });
        }
      };

      pc.ondatachannel = (event) => {
        attachChannelRef.current(remoteId, event.channel);
      };

      return entry;
    },
    [sendSignal, updateSession]
  );

  /** Wires up DataChannel events and starts the E2EE handshake. */
  const attachChannel = useCallback(
    (remoteId: string, channel: RTCDataChannel) => {
      const entry = connectionsRef.current.get(remoteId);
      if (!entry) return;
      entry.channel = channel;

      channel.onopen = () => {
        updateSession(remoteId, { channelOpen: true, status: "connected" });
        void beginKeyExchange(remoteId);
      };

      channel.onclose = () => {
        updateSession(remoteId, { channelOpen: false });
      };

      channel.onmessage = async (event) => {
        const current = connectionsRef.current.get(remoteId);
        if (!current || typeof event.data !== "string") return;

        let parsed: unknown;
        try {
          parsed = JSON.parse(event.data);
        } catch {
          return;
        }

        // Key exchange frames are plaintext public keys; everything else is ciphertext.
        if (isKeyExchangeFrame(parsed)) {
          await completeKeyExchange(remoteId, parsed.jwk);
          return;
        }

        if (!current.sharedKey || !isEnvelope(parsed)) return;
        try {
          const text = await decryptMessage(current.sharedKey, parsed);
          appendMessage(remoteId, {
            id: crypto.randomUUID(),
            from: "peer",
            text,
            time: Date.now(),
          });
        } catch {
          // Authentication failure: discard silently; never display unverified data.
        }
      };
    },
    [appendMessage, beginKeyExchange, completeKeyExchange, updateSession]
  );

  useEffect(() => {
    attachChannelRef.current = attachChannel;
  }, [attachChannel]);

  /** Adds ICE candidates that arrived before the remote description was set. */
  const flushPendingIce = useCallback(async (remoteId: string) => {
    const entry = connectionsRef.current.get(remoteId);
    if (!entry) return;
    for (const candidate of entry.pendingIce) {
      await entry.pc.addIceCandidate(candidate).catch(() => {});
    }
    entry.pendingIce = [];
  }, []);

  /** Handles incoming signaling payloads addressed to this device. */
  const handleSignal = useCallback(
    async (payload: SignalPayload) => {
      if (payload.to !== localIdRef.current) return;

      if (payload.type === "offer") {
        const entry = getOrCreatePC(payload.from);
        await entry.pc.setRemoteDescription(payload.sdp);
        entry.remoteDescriptionSet = true;
        await flushPendingIce(payload.from);
        const answer = await entry.pc.createAnswer();
        await entry.pc.setLocalDescription(answer);
        sendSignal({
          type: "answer",
          from: localIdRef.current,
          to: payload.from,
          sdp: entry.pc.localDescription!.toJSON(),
        });
        updateSession(payload.from, { status: "negotiating" });
      } else if (payload.type === "answer") {
        const entry = connectionsRef.current.get(payload.from);
        if (!entry) return;
        await entry.pc.setRemoteDescription(payload.sdp);
        entry.remoteDescriptionSet = true;
        await flushPendingIce(payload.from);
      } else if (payload.type === "ice") {
        const entry = connectionsRef.current.get(payload.from);
        if (!entry) return;
        if (entry.remoteDescriptionSet) {
          await entry.pc.addIceCandidate(payload.candidate).catch(() => {});
        } else {
          entry.pendingIce.push(payload.candidate);
        }
      }
    },
    [flushPendingIce, getOrCreatePC, sendSignal, updateSession]
  );

  useEffect(() => {
    handleSignalRef.current = handleSignal;
  }, [handleSignal]);

  /** Initiates a WebRTC connection to a peer selected from the radar. */
  const connect = useCallback(
    async (remoteId: string) => {
      if (!localIdRef.current || remoteId === localIdRef.current) return;
      if (connectionsRef.current.has(remoteId)) return;

      updateSession(remoteId, { status: "negotiating" });
      const entry = getOrCreatePC(remoteId);
      const channel = entry.pc.createDataChannel("dropchat", { ordered: true });
      attachChannel(remoteId, channel);

      const offer = await entry.pc.createOffer();
      await entry.pc.setLocalDescription(offer);
      sendSignal({
        type: "offer",
        from: localIdRef.current,
        to: remoteId,
        sdp: entry.pc.localDescription!.toJSON(),
      });
    },
    [attachChannel, getOrCreatePC, sendSignal, updateSession]
  );

  const sendMessage = useCallback(
    async (remoteId: string, text: string) => {
      const entry = connectionsRef.current.get(remoteId);
      if (!entry?.channel || !entry.sharedKey || entry.channel.readyState !== "open") return;
      const envelope = await encryptMessage(entry.sharedKey, text);
      entry.channel.send(JSON.stringify(envelope));
      appendMessage(remoteId, {
        id: crypto.randomUUID(),
        from: "me",
        text,
        time: Date.now(),
      });
    },
    [appendMessage]
  );

  const disconnect = useCallback((remoteId: string) => {
    const entry = connectionsRef.current.get(remoteId);
    if (entry) {
      entry.channel?.close();
      entry.pc.close();
      connectionsRef.current.delete(remoteId);
    }
    setSessions((prev) => {
      const next = { ...prev };
      delete next[remoteId];
      return next;
    });
  }, []);

  const renameAlias = useCallback((next: string) => {
    aliasRef.current = next;
    saveAlias(next);
    setAlias(next);
    channelRef.current?.track({
      id: localIdRef.current,
      alias: next,
      deviceType: deviceTypeRef.current,
    } satisfies PresenceState);
  }, []);

  /** Bootstraps identity, generates keys, joins the IP-based room, and tracks presence. */
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setStatus("error");
      return;
    }

    let cancelled = false;
    let channel: RealtimeChannel | null = null;
    const id = loadOrCreateDeviceId();
    const initialAlias = loadOrCreateAlias();
    localIdRef.current = id;
    aliasRef.current = initialAlias;
    deviceTypeRef.current = detectDeviceType();
    setLocalId(id);
    setAlias(initialAlias);

    const init = async () => {
      try {
        keyPairRef.current = await generateKeyPair();
      } catch {
        setStatus("error");
        return;
      }

      let ip = "127.0.0.1";
      try {
        const res = await fetch("/api/ip", { cache: "no-store" });
        const data = (await res.json()) as { ip: string };
        ip = data.ip;
      } catch {
        // Fall back to the default room if the IP lookup fails.
      }
      if (cancelled) return;

      const roomName = `dropchat:${ip.replace(/[^a-zA-Z0-9.:-]/g, "_")}`;
      channel = supabase.channel(roomName, {
        config: {
          broadcast: { self: false, ack: false },
          presence: { key: id },
        },
      });

      channel
        .on("presence", { event: "sync" }, () => {
          if (!channel) return;
          const state = channel.presenceState<PresenceState>();
          const list: Peer[] = [];
          for (const key of Object.keys(state)) {
            const entries = state[key];
            const latest = entries[entries.length - 1];
            if (latest && latest.id !== localIdRef.current) {
              list.push({
                id: latest.id,
                alias: latest.alias,
                deviceType: latest.deviceType,
              });
            }
          }
          setPeers(list);
        })
        .on("broadcast", { event: "signal" }, ({ payload }) => {
          void handleSignalRef.current(payload as SignalPayload);
        })
        .subscribe(async (state) => {
          if (cancelled) return;
          if (state === "SUBSCRIBED") {
            channelRef.current = channel;
            await channel?.track({
              id,
              alias: aliasRef.current,
              deviceType: deviceTypeRef.current,
            } satisfies PresenceState);
            setStatus("online");
          } else if (state === "CHANNEL_ERROR" || state === "TIMED_OUT") {
            setStatus("error");
          }
        });
    };

    void init();

    return () => {
      cancelled = true;
      connectionsRef.current.forEach((entry) => {
        entry.channel?.close();
        entry.pc.close();
      });
      connectionsRef.current.clear();
      channel?.unsubscribe();
      channelRef.current = null;
    };
  }, []);

  return {
    status,
    peers,
    sessions,
    localIdentity: {
      id: localId,
      alias,
      deviceType: deviceTypeRef.current,
    } as LocalIdentity,
    connect,
    sendMessage,
    disconnect,
    renameAlias,
  };
}
