export type LinkItem = {
  id: string;
  group_name: string;
  label: string;
  description: string | null;
  group_name_en?: string | null;
  label_en?: string | null;
  description_en?: string | null;
  url: string;
  position: number;
  is_featured: boolean;
  is_active: boolean;
};

export const fallbackLinks: LinkItem[] = [
  {
    id: "6c740000-0000-4000-8000-000000000001",
    group_name: "Karya",
    label: "Portfolio",
    description: "Proyek dan pengalaman",
    url: "https://www.daffaraihan.my.id",
    position: 1,
    is_featured: false,
    is_active: true,
  },
  {
    id: "6c740000-0000-4000-8000-000000000002",
    group_name: "Karya",
    label: "Artikel",
    description: "Catatan teknis",
    url: "https://www.daffaraihan.my.id/articles",
    position: 2,
    is_featured: false,
    is_active: true,
  },
  {
    id: "6c740000-0000-4000-8000-000000000003",
    group_name: "Lagi dibikin",
    label: "Peta kopi buat nugas",
    description: "Cari yang ada colokan, wifi, dan masih buka",
    url: "https://coffee.daffaraihan.my.id",
    position: 3,
    is_featured: true,
    is_active: false,
  },
  {
    // TODO: minta handle TikTok ke pemilik.
    id: "6c740000-0000-4000-8000-000000000004",
    group_name: "Temui saya",
    label: "TikTok",
    description: null,
    url: "TODO",
    position: 4,
    is_featured: false,
    is_active: false,
  },
  {
    id: "6c740000-0000-4000-8000-000000000005",
    group_name: "Temui saya",
    label: "Instagram",
    description: "@dffar.hn",
    url: "https://instagram.com/dffar.hn",
    position: 5,
    is_featured: false,
    is_active: true,
  },
  {
    id: "6c740000-0000-4000-8000-000000000006",
    group_name: "Temui saya",
    label: "GitHub",
    description: "Dffarhn",
    url: "https://github.com/Dffarhn",
    position: 6,
    is_featured: false,
    is_active: true,
  },
  {
    id: "6c740000-0000-4000-8000-000000000007",
    group_name: "Temui saya",
    label: "LinkedIn",
    description: "in/dapdap",
    url: "https://linkedin.com/in/dapdap",
    position: 7,
    is_featured: false,
    is_active: true,
  },
  {
    id: "6c740000-0000-4000-8000-000000000008",
    group_name: "Temui saya",
    label: "Google Maps & ulasan",
    description: "Ulasan · Sleman",
    url: "https://www.google.com/maps?cid=1857870803149714605",
    position: 8,
    is_featured: false,
    is_active: true,
  },
];
