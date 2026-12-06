/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

export type ConnectionStatus = "connecting" | "online" | "offline" | "error";

export interface LocalIdentity {
  id: string;
  alias: string;
  deviceType: "mobile" | "desktop";
}

export interface Peer {
  id: string;
  alias: string;
  deviceType: "mobile" | "desktop";
}

export interface ChatMessage {
  id: string;
  from: "me" | "peer";
  text: string;
  time: number;
}

export type SessionStatus = "idle" | "negotiating" | "connected" | "failed";

export interface ChatSession {
  peerId: string;
  status: SessionStatus;
  channelOpen: boolean;
  encryptionReady: boolean;
  verificationCode: string | null;
  messages: ChatMessage[];
}

/** Wire format sent over the Supabase Broadcast channel for signaling. */
export type SignalPayload =
  | { type: "offer"; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: "answer"; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: "ice"; from: string; to: string; candidate: RTCIceCandidateInit }
  | { type: "e2ee-pubkey"; from: string; to: string; key: JsonWebKey };

/** Wire format sent over the WebRTC DataChannel. Always encrypted. */
export interface EncryptedEnvelope {
  iv: string;
  ciphertext: string;
}
