# Matra Lisensi (web)

Versi web / PWA dari `tools/MatraLisensi` untuk membuat key aktivasi dan token Super Admin, juga dari ponsel.
File statis saja, tanpa server: tanda tangan dibuat di browser (WebCrypto ECDSA P-256), format token sama dengan
`MatraLib/Lib/General/TandaLisensi.cs` (diuji silang `uji.mjs`).

- Kunci privat diimpor sekali dari `kunci-privat.pem` (`%APPDATA%\MatraLisensi`), disimpan sebagai CryptoKey
  non-extractable di IndexedDB perangkat itu. Tidak pernah ikut di folder ini / di-upload. Hapus lewat tombol di halaman.
- Harus dibuka lewat HTTPS atau `localhost` (WebCrypto + service worker). Coba lokal: `npx serve tools/MatraLisensiWeb`
  atau `python -m http.server -d tools/MatraLisensiWeb 8080`, lalu buka `http://localhost:8080`.
- Hosting HTTPS statis mana saja (GitHub Pages, Netlify, Vercel, Cloudflare Pages): unggah isi folder ini saja.
  Halaman tanpa kunci tidak bisa membuat key, jadi URL-nya tidak rahasia; yang rahasia hanya perangkat yang sudah diberi kunci.
- Ubah file = naikkan `CACHE` di `sw.js`.
- Uji: `node tools/MatraLisensiWeb/uji.mjs` (lalu verifikasi .NET, lihat isi uji.mjs).
