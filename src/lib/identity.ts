/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

const ADJECTIVES = [
  "Ghost", "Silent", "Swift", "Quiet", "Amber", "Iron", "Lunar", "Hollow",
  "Velvet", "Rapid", "Misty", "Stone", "Echo", "Neon", "Cobalt", "Sable",
];

const ANIMALS = [
  "Fox", "Owl", "Wolf", "Hawk", "Lynx", "Raven", "Otter", "Falcon",
  "Heron", "Badger", "Crane", "Viper", "Marten", "Ibex", "Gecko", "Moth",
];

const ALIAS_KEY = "dropchat-alias";
const ID_KEY = "dropchat-device-id";

function randomFrom<T>(items: T[]): T {
  const buf = new Uint32Array(1);
  window.crypto.getRandomValues(buf);
  return items[buf[0] % items.length];
}

export function generateAlias(): string {
  return `${randomFrom(ADJECTIVES)} ${randomFrom(ANIMALS)}`;
}

/** Ephemeral random ID for this tab; not tied to any account or server record. */
export function generateDeviceId(): string {
  const bytes = new Uint8Array(12);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function detectDeviceType(): "mobile" | "desktop" {
  if (typeof navigator === "undefined") return "desktop";
  return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "desktop";
}

/**
 * Reads the alias from sessionStorage so it survives reloads within the same
 * tab but is never written to a server. Falls back to a fresh alias.
 */
export function loadOrCreateAlias(): string {
  if (typeof window === "undefined") return "Silent Owl";
  const existing = window.sessionStorage.getItem(ALIAS_KEY);
  if (existing) return existing;
  const alias = generateAlias();
  window.sessionStorage.setItem(ALIAS_KEY, alias);
  return alias;
}

export function saveAlias(alias: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ALIAS_KEY, alias);
}

export function loadOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "server";
  const existing = window.sessionStorage.getItem(ID_KEY);
  if (existing) return existing;
  const id = generateDeviceId();
  window.sessionStorage.setItem(ID_KEY, id);
  return id;
}
