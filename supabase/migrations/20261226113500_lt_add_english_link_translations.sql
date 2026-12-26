alter table public.lt_links
  add column if not exists label_en text constraint lt_links_label_en_check check (label_en is null or char_length(label_en) between 1 and 60),
  add column if not exists description_en text constraint lt_links_description_en_check check (description_en is null or char_length(description_en) <= 100),
  add column if not exists group_name_en text constraint lt_links_group_name_en_check check (group_name_en is null or char_length(group_name_en) between 1 and 60);
notify pgrst, 'reload schema';
