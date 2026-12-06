/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

import type { EncryptedEnvelope } from "@/lib/types";

/**
 * Application-layer end-to-end encryption using the Web Crypto API.
 * Flow: ECDH P-256 key agreement -> shared AES-GCM 256 key.
 * Each peer generates an ephemeral key pair per session, exchanges only
 * public keys over the DataChannel, and derives the same secret.
 */

const ECDH_PARAMS: EcKeyGenParams = { name: "ECDH", namedCurve: "P-256" };

function getSubtle(): SubtleCrypto {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto API is unavailable. Use HTTPS or localhost.");
  }
  return window.crypto.subtle;
}

export async function generateKeyPair(): Promise<CryptoKeyPair> {
  return getSubtle().generateKey(ECDH_PARAMS, true, ["deriveKey", "deriveBits"]);
}

export async function exportPublicKey(key: CryptoKey): Promise<JsonWebKey> {
  return getSubtle().exportKey("jwk", key);
}

export async function importPublicKey(jwk: JsonWebKey): Promise<CryptoKey> {
  return getSubtle().importKey("jwk", jwk, ECDH_PARAMS, true, []);
}

/**
 * Derives the shared AES-GCM 256 key from our private key and the peer's
 * public key. Both sides compute an identical key without it ever being sent.
 */
export async function deriveSharedKey(
  privateKey: CryptoKey,
  peerPublicKey: CryptoKey
): Promise<CryptoKey> {
  return getSubtle().deriveKey(
    { name: "ECDH", public: peerPublicKey },
    privateKey,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

/**
 * Produces a 6-character verification code from the shared secret via SHA-256.
 * Both peers display the same code; a mismatch indicates a MITM attack.
 */
export async function deriveVerificationCode(sharedKey: CryptoKey): Promise<string> {
  const raw = await getSubtle().exportKey("raw", sharedKey);
  const digest = await getSubtle().digest("SHA-256", raw);
  const bytes = new Uint8Array(digest);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

export async function encryptMessage(
  sharedKey: CryptoKey,
  plaintext: string
): Promise<EncryptedEnvelope> {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = toArrayBuffer(new TextEncoder().encode(plaintext));
  const cipher = await getSubtle().encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    sharedKey,
    encoded
  );
  return {
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(cipher)),
  };
}

export async function decryptMessage(
  sharedKey: CryptoKey,
  envelope: EncryptedEnvelope
): Promise<string> {
  const plain = await getSubtle().decrypt(
    { name: "AES-GCM", iv: fromBase64(envelope.iv) },
    sharedKey,
    fromBase64(envelope.ciphertext)
  );
  return new TextDecoder().decode(plain);
}

/** Copies bytes into a standalone ArrayBuffer so they satisfy BufferSource in every TypeScript version. */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer as ArrayBuffer;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function fromBase64(b64: string): ArrayBuffer {
  const binary = window.atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}
