# Tugas (kerjakan berurutan)

- [x] 1. Scaffold Next.js + TS, `git init`, `.gitignore`, `.env.example`. Selesai bila: `npm run build` lolos.
- [x] 2. Halaman `/` statis persis mockup, data dari `src/data/fallback-links.ts` (isi tabel "Link awal"). Selesai bila: tampil benar di 360px dan 1280px, terang dan gelap.
- [x] 3. Jalankan `supabase/schema.sql` (minta pemilik) dan buat `supabase/seed.sql` dari tabel link awal. Halaman `/` membaca `lt_links`, jatuh ke fallback saat gagal.
- [x] 4. `/go/[id]` mencatat klik lalu redirect. Selesai bila: klik tercatat, bot tidak, id ngawur ke `/`.
- [x] 5. `/admin/login` dan proteksi `/admin` di server (cek `lt_is_admin`). Selesai bila: user non-admin ditolak.
- [x] 6. CRUD link, urutan, aktif/nonaktif; `revalidatePath('/')` setelah simpan.
- [x] 7. Statistik klik di `/admin`.
- [x] 8. Metadata, OG image (`next/og`), favicon, 404. Cek Lighthouse.
  - Lighthouse mobile pada build produksi lokal, tiga kali pengukuran: Performance 100, 100, 100 dan Accessibility 100, 100, 100 (target >= 95).
- [x] 9. Uji RLS dengan publishable key: baca `lt_clicks` kosong, insert/update `lt_links` ditolak.
- [ ] 10. Deploy (lihat bawah) setelah pemilik setuju.

## Deploy
1. Buat repo GitHub `linktree`, import ke Vercel sebagai proyek baru. `vercel.json` menetapkan framework Next.js, perintah build, dan deteksi otomatis direktori output. Root Directory di Vercel harus mengarah ke folder yang berisi `package.json`.
2. Isi dua env variable di Vercel.
3. Settings > Domains: tambah `linktree.daffaraihan.my.id`.
4. Di DNS domain, buat CNAME `linktree` ke nilai yang ditampilkan Vercel.
