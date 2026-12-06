# Tutorial DropChat

## A. Menjalankan di localhost
1. Pasang Node.js 18.18 atau lebih baru.
2. Jalankan `npm install`.
3. Salin `.env.local.example` menjadi `.env.local` dan isi nilai Supabase.
4. Jalankan `npm run dev`, lalu buka http://localhost:3000.

**Uji di dua tab:** buka dua tab di browser yang sama. Keduanya berada di room yang sama. Klik kartu tab lain di radar sampai muncul "Direct P2P channel open" dan kode verifikasi. Kedua tab harus menampilkan kode enam karakter yang sama.

**Uji laptop + smartphone:** jalankan `npm run dev -- -H 0.0.0.0` di laptop, lalu buka `http://<IP-LAN-laptop>:3000` di ponsel dalam Wi-Fi yang sama.

> Catatan: `crypto.subtle` hanya berjalan di localhost atau HTTPS. Untuk ponsel, gunakan URL Vercel (HTTPS) atau tunnel seperti `ngrok http 3000`.

## B. Supabase
1. Buat akun di https://supabase.com lalu klik **New project**.
2. Buka **Project Settings → API**.
3. Salin **Project URL** ke `NEXT_PUBLIC_SUPABASE_URL` dan **anon public** key ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Tidak perlu tabel atau SQL. DropChat hanya memakai Realtime Broadcast dan Presence.

## C. Push ke GitHub
```bash
git init
git add .
git commit -m "Initial commit: DropChat by Ben Timothy"
git branch -M main
git remote add origin https://github.com/BenTimothyM/dropchat.git
git push -u origin main
```
Buat repositori kosong `dropchat` di GitHub terlebih dahulu.

## D. Deploy ke Vercel
1. Login di https://vercel.com dengan GitHub, lalu **Add New → Project** dan pilih repositori `dropchat`.
2. Tambahkan Environment Variables: `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Klik **Deploy**, lalu buka URL `*.vercel.app` di kedua perangkat.

## E. Pasang sebagai PWA
- iPhone: buka di Safari, lalu **Share → Add to Home Screen**.
- Android: buka di Chrome, lalu **⋮ → Install app**.
