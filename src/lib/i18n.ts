export type Language = "id" | "en";

const english: Record<string, string> = {
  "Terang": "Light",
  "Gelap": "Dark",
  "Web, backend, dan produk yang dipakai orang.": "Web apps, backend systems, and products people use.",
  "Daffa Raihan, full-stack developer. Web, backend, dan produk yang dipakai orang.":
    "Daffa Raihan, full-stack developer. Web apps, backend systems, and products people use.",
  "Jeda animasi latar": "Pause background animation",
  "Luncurkan roket": "Launch the rocket",
  "ketuk untuk ship": "tap to ship",
  "Karya": "Work",
  "Lagi dibikin": "In progress",
  "Temui saya": "Find me",
  "Artikel": "Articles",
  "Proyek dan pengalaman": "Projects and experience",
  "Catatan teknis": "Technical notes",
  "Peta kopi buat nugas": "Coffee map for studying",
  "Cari yang ada colokan, wifi, dan masih buka": "Find open cafés with power outlets and Wi-Fi",
  "Google Maps & ulasan": "Google Maps & reviews",
  "Ulasan · Sleman": "Reviews · Sleman",

  "Halaman tidak ditemukan": "Page not found",
  "Halaman tidak ditemukan.": "Page not found.",
  "Halaman tidak ditemukan · Daffa Raihan": "Page not found · Daffa Raihan",
  "Alamat yang kamu buka tidak tersedia atau sudah dipindahkan.":
    "The address you opened is unavailable or has been moved.",
  "Kembali ke halaman utama": "Back to home",

  "Login Admin · Daffa Raihan": "Admin Login · Daffa Raihan",
  "Admin · Daffa Raihan": "Admin · Daffa Raihan",
  "Login Admin": "Admin Login",
  "Masuk untuk mengelola link Daffa Raihan.": "Sign in to manage Daffa Raihan's links.",
  "Akun ini tidak memiliki akses admin.": "This account does not have admin access.",
  "Supabase tidak dapat dihubungi atau belum dikonfigurasi.":
    "Supabase is unreachable or has not been configured.",
  "Supabase tidak dapat dihubungi atau belum dikonfigurasi. Coba lagi nanti.":
    "Supabase is unreachable or has not been configured. Try again later.",
  "Keluar": "Sign out",
  "Memproses…": "Processing…",
  "Masuk": "Sign in",
  "Admin tidak tersedia": "Admin unavailable",
  "Kelola Link": "Manage Links",
  "Lihat halaman": "View page",
  "Statistik gagal dimuat. Muat ulang halaman untuk mencoba lagi.":
    "Failed to load statistics. Reload the page to try again.",
  "Statistik klik": "Click statistics",
  "7 hari terakhir": "Last 7 days",
  "30 hari terakhir": "Last 30 days",
  "Sumber referrer teratas (30 hari)": "Top referrers (30 days)",
  "Langsung atau tidak diketahui": "Direct or unknown",
  "Langsung / tidak diketahui": "Direct / unknown",
  "Belum ada klik.": "No clicks yet.",
  "Daftar link gagal dimuat. Muat ulang halaman untuk mencoba lagi.":
    "Failed to load links. Reload the page to try again.",

  "Tambah link": "Add link",
  "Grup": "Group",
  "https://… atau mailto:…": "https://… or mailto:…",
  "Keterangan": "Description",
  "Aktif": "Active",
  "Nonaktif": "Inactive",
  "Unggulan": "Featured",
  "Simpan perubahan": "Save changes",
  "Batal": "Cancel",
  "Menyimpan…": "Saving…",
  "Tutup": "Close",
  "Daftar link": "Link list",
  "Urutan diubah di antara link dalam grup dan jenis tampilan yang sama.":
    "Links are reordered among other links in the same group and display type.",
  "Belum ada link. Tambahkan link pertama melalui formulir.":
    "No links yet. Add your first link using the form.",
  "7 hari": "7 days",
  "30 hari": "30 days",
  "Urutan": "Order",
  "Tindakan": "Actions",
  "Naik": "Up",
  "Turun": "Down",
  "Naikkan": "Move up",
  "Turunkan": "Move down",
  "Nonaktifkan": "Deactivate",
  "Aktifkan": "Activate",
  "Hapus": "Delete",

  "Isi email dan password.": "Enter your email and password.",
  "Supabase belum dikonfigurasi.": "Supabase has not been configured.",
  "Login gagal. Periksa email dan password, lalu coba lagi.":
    "Login failed. Check your email and password, then try again.",
  "Tidak dapat memeriksa akses admin. Coba lagi.": "Unable to check admin access. Try again.",
  "Tidak dapat menghubungi server. Coba lagi.": "Unable to connect to the server. Try again.",
  "Akses ditolak. Silakan login sebagai admin.": "Access denied. Please sign in as an admin.",
  "ID link tidak valid.": "Invalid link ID.",
  "Grup harus berisi 1–60 karakter.": "Group must contain 1–60 characters.",
  "Label harus berisi 1–60 karakter.": "Label must contain 1–60 characters.",
  "Keterangan maksimal 100 karakter.": "Description must be 100 characters or fewer.",
  "URL harus diawali https:// atau mailto: dan valid.":
    "URL must be valid and start with https:// or mailto:.",
  "Link gagal disimpan. Muat ulang halaman dan coba lagi.":
    "Failed to save link. Reload the page and try again.",
  "Link gagal ditambahkan. Coba lagi.": "Failed to add link. Try again.",
  "Link berhasil diperbarui.": "Link updated successfully.",
  "Link berhasil ditambahkan.": "Link added successfully.",
  "Urutan gagal diubah. Coba lagi.": "Failed to change order. Try again.",
  "Isi URL yang valid sebelum mengaktifkan link ini.": "Enter a valid URL before activating this link.",
  "Status link gagal diubah. Coba lagi.": "Failed to change link status. Try again.",
  "Link gagal dihapus. Coba lagi.": "Failed to delete link. Try again.",
  "Tindakan tidak dikenal.": "Unknown action.",
  "Link berhasil dihapus.": "Link deleted successfully.",
  "Perubahan berhasil disimpan.": "Changes saved successfully.",
  "Terjadi kesalahan. Muat ulang halaman dan coba lagi.": "Something went wrong. Reload the page and try again.",
  "Terjemahan bahasa Inggris (opsional)": "English translation (optional)",
  "Label bahasa Inggris": "English label",
  "Grup bahasa Inggris": "English group",
  "Keterangan bahasa Inggris": "English description",
  "Jika dikosongkan, terjemahan bawaan atau teks asli akan digunakan.":
    "If left blank, the built-in translation or the original text will be used.",
  "Terjemahan bahasa Inggris terlalu panjang.": "English translation is too long.",
};

const dictionary = new Map(Object.entries(english));

export function toEnglish(text: string): string {
  return dictionary.get(text) ?? text;
}

export function translate(text: string, language: Language): string {
  return language === "en" ? toEnglish(text) : text;
}

export function englishContent(text: string, custom?: string | null): string {
  return custom?.trim() || toEnglish(text);
}
