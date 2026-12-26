-- Data awal. Aman dijalankan ulang tanpa menimpa perubahan admin.
-- TODO: minta handle TikTok ke pemilik. TikTok disimpan nonaktif dengan URL TODO.
insert into public.lt_links (id, group_name, label, description, url, position, is_featured, is_active) values
  ('6c740000-0000-4000-8000-000000000001', 'Karya', 'Portfolio', 'Proyek dan pengalaman', 'https://www.daffaraihan.my.id', 1, false, true),
  ('6c740000-0000-4000-8000-000000000002', 'Karya', 'Artikel', 'Catatan teknis', 'https://www.daffaraihan.my.id/articles', 2, false, true),
  ('6c740000-0000-4000-8000-000000000003', 'Lagi dibikin', 'Peta kopi buat nugas', 'Cari yang ada colokan, wifi, dan masih buka', 'https://coffee.daffaraihan.my.id', 3, true, false),
  ('6c740000-0000-4000-8000-000000000004', 'Temui saya', 'TikTok', null, 'TODO', 4, false, false),
  ('6c740000-0000-4000-8000-000000000005', 'Temui saya', 'Instagram', '@dffar.hn', 'https://instagram.com/dffar.hn', 5, false, true),
  ('6c740000-0000-4000-8000-000000000006', 'Temui saya', 'GitHub', 'Dffarhn', 'https://github.com/Dffarhn', 6, false, true),
  ('6c740000-0000-4000-8000-000000000007', 'Temui saya', 'LinkedIn', 'in/dapdap', 'https://linkedin.com/in/dapdap', 7, false, true),
  ('6c740000-0000-4000-8000-000000000008', 'Temui saya', 'Google Maps & ulasan', 'Ulasan · Sleman', 'https://www.google.com/maps?cid=1857870803149714605', 8, false, true)
on conflict (id) do nothing;
