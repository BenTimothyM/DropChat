<!--
  DropChat - Instant Local P2P Encrypted Chat
  Created by Ben Timothy
  GitHub: https://github.com/BenTimothyM
  Portfolio: https://nneb.is-a.dev/
-->

# DropChat

**Instant Local P2P Encrypted Chat.** Devices on the same Wi-Fi discover each other and chat directly, peer to peer, with end-to-end encryption. Nothing is stored on a server.

Created by **Ben Timothy**
- GitHub: https://github.com/BenTimothyM
- Portfolio: https://nneb.is-a.dev/

## Stack
Next.js (App Router) · Tailwind CSS · Supabase Realtime (Broadcast + Presence) · WebRTC `RTCDataChannel` · Web Crypto API (ECDH P-256 → AES-GCM 256)

## Run locally
```bash
npm install
cp .env.local.example .env.local   # isi nilai Supabase
npm run dev
```
Buka http://localhost:3000.

Lihat TUTORIAL.md untuk panduan lengkap (Supabase, GitHub, Vercel, PWA).
