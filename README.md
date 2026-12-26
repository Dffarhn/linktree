# Linktree Daffa Raihan

Halaman link pribadi untuk `linktree.daffaraihan.my.id`, dibuat dengan Next.js App Router, TypeScript, dan Supabase.

## Menjalankan secara lokal

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Isi `.env.local` dengan URL dan publishable key proyek Supabase `thfzunbyofuoioaspkzi`. Proyek ini dipakai bersama aplikasi `coffee`; seluruh objek database Linktree memakai awalan `lt_`. Jangan gunakan service role key.

Tanpa Supabase, atau ketika Supabase tidak dapat dihubungi, halaman utama menampilkan data dari `src/data/fallback-links.ts`.

## Database

Untuk proyek baru, jalankan `supabase/schema.sql`, lalu `supabase/seed.sql`. Skema sudah diterapkan pada proyek `thfzunbyofuoioaspkzi`.

Buat pengguna di Supabase Authentication > Users dan matikan pendaftaran pengguna baru. Jadikan pengguna tersebut admin:

```sql
insert into public.lt_admins (user_id) values ('<uuid-user>') on conflict do nothing;
```

Panel admin tersedia di `/admin`.

## Tema dan bahasa

Kontrol di bagian atas halaman memungkinkan pengunjung memilih tema terang atau gelap dan bahasa Indonesia atau Inggris. Pilihan disimpan di `localStorage`.

Konten link yang sudah ada memiliki terjemahan bawaan. Untuk link baru atau yang diubah, admin dapat mengisi terjemahan bahasa Inggris opsional. Jika terjemahan tidak tersedia, teks asli tetap ditampilkan. Untuk database yang sudah ada, terapkan `supabase/migrations/20261226113500_lt_add_english_link_translations.sql`; migrasi ini sudah diterapkan pada proyek `thfzunbyofuoioaspkzi`.

## Pemeriksaan

Pada build produksi, halaman utama `/` disajikan sebagai HTML ringan melalui `src/app/lt-home/route.tsx`, dengan komponen, desain, dan metadata yang sama. CSS dibundel langsung ke dalam route tersebut, dan font Bricolage Grotesque serta DM Mono disajikan dari `public/fonts`, sehingga halaman tetap memiliki gaya dan font saat build maupun regenerasi ISR di Vercel. Data tetap diperbarui setiap 60 detik dan setelah perubahan di admin. Mode development menggunakan `src/app/page.tsx` secara langsung.

```bash
npm run build
npm run typecheck
npm run test:rls
```

## TODO

- TODO: minta handle TikTok ke pemilik. Link TikTok disimpan nonaktif sampai URL-nya diisi melalui admin.
- Link peta kopi tetap nonaktif sampai rilis.

Deploy dilakukan setelah pemilik menyetujuinya. Langkah deploy ada di `docs/TASKS.md`.
