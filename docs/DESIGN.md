# Desain: Linktree

Sumber kebenaran visual: `design/mockup.html`. Pakai ulang CSS dan SVG-nya, jangan disederhanakan.

Rasa: poster berani, bukan daftar tombol. Temanya "Untangle it. / Then ship it." (dua baris).

## Token
paper #f2f0e8 / #0e0f0c (gelap) · card #fffdf6 / #1a1b16 · ink #161713 / #f2f0e8 · signal #3157ff · acid #dfff4f · coral #ff6a45
Font: Bricolage Grotesque (500-800), DM Mono (label). Tema awal mengikuti `prefers-color-scheme`. Pengunjung dapat memilih tema terang atau gelap serta bahasa Indonesia atau Inggris melalui kontrol di bagian atas semua halaman. Pilihan disimpan di browser. Tagline "Untangle it. Then ship it." tetap digunakan dalam kedua bahasa.

## Susunan (satu kolom, maks 460px)
1. **Hero** biru: monogram miring, pil "Jogja, ID" berdenyut, headline besar, pita berjalan.
2. **Unggulan** (`is_featured`): kartu acid dengan ilustrasi peta SVG.
3. **Grup baris**: ikon berwarna, label, keterangan, tombol panah.
4. **Grid sosial** 2 kolom.

## Interaksi
Semua kartu "tombol fisik": bayangan solid 5px, naik saat hover, amblas saat ditekan; panah berputar. Masuk bertahap 60ms. `prefers-reduced-motion` mematikan semua animasi.

## Latar halaman publik
Latar animasi terinspirasi diagram "One path · three roles" di daffaraihan.my.id: jalur bercabang dengan sinyal bergerak, titik yang berdenyut, pola titik, dan gradasi warna lembut. Dibuat dengan SVG dan CSS tanpa React di browser. Pengunjung dapat menjeda animasi melalui kontrol di footer. `prefers-reduced-motion` menampilkan latar statis.

## Data
Grup: `Karya`, `Temui saya` (tampil sebagai grid). Ikon dipilih dari host URL (instagram, github, linkedin, google maps, tiktok), selain itu ikon umum. Ikon ganjil di grid melebar penuh (kelas `.wide`).

## Admin
Token sama, tanpa animasi dan hiasan. Tabel menjadi kartu di layar < 640px.

## 3D di hero (Sculta)
Berputar otomatis (8 detik): benang kusut bergetar, terurai jadi percikan, roket meluncur dengan jejak api, lalu kusut muncul lagi. Latar: planet bercincin, roda gigi, bintang, halo, garis orbit. Tanpa interaksi ketuk.
- Model: `model/*.sculta` -> `npm run model` -> `public/model/*.glb`
- Adegan: `hero3d/main.js` -> `npm run hero` -> `public/hero3d.js` (hasil build ikut di-commit)
- Dimuat setelah halaman selesai lewat `public/hero3d-loader.js` (halaman `/` statis, tanpa hidrasi React). Dilewati saat hemat data; diam bila `prefers-reduced-motion` atau animasi dijeda.
