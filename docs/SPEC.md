# Spesifikasi: Linktree pribadi

## Tujuan
Satu halaman untuk bio TikTok/Instagram: semua link Daffa, cepat dibuka di HP, dengan hitungan klik.

## Stack
- Next.js (App Router, TypeScript), CSS biasa (CSS Modules / globals.css)
- `@supabase/supabase-js` + `@supabase/ssr`
- Font lokal di `public/fonts` (Bricolage Grotesque, DM Mono)
- Vercel Hobby, Supabase Free (satu proyek dipakai bersama `coffee`, tabel berawalan `lt_`)

## Halaman
| Rute | Isi |
|---|---|
| `/` | Profil, daftar link aktif per grup, footer. Server component, `revalidate = 60` |
| `/go/[id]` | Route handler: catat klik, lalu redirect 302 ke URL link |
| `/admin/login` | Login email + password (Supabase Auth) |
| `/admin` | CRUD link, ubah urutan (tombol naik/turun), aktif/nonaktif, statistik klik |

## Perilaku
- `/go/[id]`: id tidak ditemukan/nonaktif → redirect ke `/`. Gagal mencatat klik tidak boleh menghalangi redirect. User-agent berisi `bot|crawler|spider|preview` tidak dicatat.
- Link di halaman utama mengarah ke `/go/[id]`, bukan URL asli.
- Data yang dikumpulkan per klik: id link, waktu, host referrer, jenis perangkat (mobile/desktop). Tanpa IP, tanpa cookie.
- Statistik admin: total klik 7 dan 30 hari per link, plus sumber referrer teratas (lewat view `lt_click_stats`).
- Jika Supabase tidak bisa dihubungi, `/` tetap tampil memakai `src/data/fallback-links.ts`. Proyek Supabase Free bisa di-pause saat lama tidak aktif, jadi ini wajib.
- URL link hanya boleh `https://` atau `mailto:`.

## Link awal
| Grup | Label | URL |
|---|---|---|
| Karya | Portfolio | https://www.daffaraihan.my.id |
| Karya | Artikel | https://www.daffaraihan.my.id/articles |
| Lagi dibikin (unggulan) | Peta kopi buat nugas | https://coffee.daffaraihan.my.id (nonaktif sampai rilis) |
| Temui saya | TikTok | TODO: minta handle ke pemilik (nonaktif) |
| Temui saya | Instagram | https://instagram.com/dffar.hn |
| Temui saya | GitHub | https://github.com/Dffarhn |
| Temui saya | LinkedIn | https://linkedin.com/in/dapdap |
| Temui saya | Google Maps & ulasan | https://www.google.com/maps?cid=1857870803149714605 |

## Env
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```
Tidak perlu service role key: semua akses diatur RLS.

## Di luar cakupan v1
Multi-user, tema kustom dari admin, QR code, jadwal link.

## Kriteria selesai
- Lighthouse mobile Performance dan Accessibility >= 95
- Tanpa login, tidak bisa membaca klik atau mengubah link (diuji dengan publishable key)
- OG image dan title benar saat dibagikan
