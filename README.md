![DropChat banner](public/banner.svg)
<!--
  DropChat - Instant Local P2P Encrypted Chat
  Created by Ben Timothy
  GitHub: https://github.com/BenTimothyM
  Portfolio: https://nneb.is-a.dev/
-->
# DropChat

> Instant local P2P encrypted chat. Devices on the same Wi-Fi find each other and chat directly. Messages are end-to-end encrypted and never stored on a server.

Built by **[Ben Timothy](https://github.com/BenTimothyM)** · [GitHub](https://github.com/BenTimothyM) · [Portfolio](https://nneb.is-a.dev/)

**Stack:** Next.js (App Router) · Tailwind CSS · Supabase Realtime (Broadcast + Presence) · WebRTC `RTCDataChannel` · Web Crypto API (ECDH P-256 → AES-GCM 256)

---

## What is this?

DropChat is a web chat for devices on the same local network, inspired by Snapdrop and PairDrop. The hosted app acts only as a signaling bridge: Supabase Realtime helps two devices discover each other and exchange WebRTC connection data. After that, all messages travel directly between the devices over WebRTC. No chat data passes through a server or a database, and chat history exists only in the browser's memory until the tab is closed.

---

## Quickstart

```bash
npm install
cp .env.local.example .env.local   # fill in your Supabase values
npm run dev
```

Open http://localhost:3000. Visitors land on the start page, then press **Start** to open the radar at `/radar`.

Set these environment variables in `.env.local` (and in Vercel for production). Both come from Supabase **Project Settings → API**:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon public key |

No database tables or SQL are needed.

To test, open two tabs, click the other tab on the radar, and wait until the chat shows "Direct P2P channel open" with a verification code. Both tabs must show the same six-character code.

For a phone, use the HTTPS URL from Vercel. The Web Crypto API only runs on `localhost` or HTTPS, so opening `http://192.168.x.x:3000` on a phone will fail.

→ Full setup for Supabase, GitHub, and Vercel: [TUTORIAL.md](TUTORIAL.md)

---

## How it works

1. **Discovery:** `/api/ip` reads the caller's public IP from the request headers. Devices with the same IP join the same Supabase room and appear on the radar through Presence.
2. **Signaling:** When you pick a peer, the two devices exchange WebRTC offers, answers, and ICE candidates over Supabase Broadcast.
3. **Direct connection:** A WebRTC `RTCDataChannel` opens between the two devices.
4. **Encryption:** Each device generates an ECDH P-256 key pair for the session and sends only its public key over the DataChannel. Both sides derive the same AES-GCM 256 key. Every message is encrypted with a fresh random IV before sending.
5. **Verification:** A six-character code is derived from the shared key and shown in the chat header on both devices.

---

## Features

| Feature | Description |
|---|---|
| Live radar | Shows devices on the same network with random aliases such as "Ghost Fox" or "Silent Owl". Aliases can be renamed. |
| Ephemeral chat | Messages live only in memory and disappear when the tab closes or the session ends. |
| Encryption badge | Shows `E2EE • AES-256-GCM + WebRTC` and the verification code in the chat header. |
| Copy message | Copy any message with one tap, useful for moving links or snippets between devices. |
| Light and dark mode | Follows the system preference by default and can be switched manually. |
| PWA | Installable on a phone home screen through `manifest.json`. |

---

## Security

- Chat data never reaches a server. Supabase only relays the initial connection data.
- Messages are encrypted at the application layer with AES-GCM 256 on top of WebRTC's built-in DTLS encryption.
- Compare the verification code on both devices. If the codes differ, someone may be intercepting the connection, so do not trust that session.
- Aliases are random labels and do not identify the person behind a device.
- The code has not been independently audited. Treat it as a learning and personal-use project.

---

## About

DropChat was created by **[Ben Timothy](https://github.com/BenTimothyM)**.

- **GitHub:** https://github.com/BenTimothyM
- **Portfolio:** https://nneb.is-a.dev/
