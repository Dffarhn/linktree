import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  db: { retry: false },
});

function denied(result, name) {
  assert.ok(result.error, `${name}: seharusnya ditolak`);
  assert.equal(result.error.code, "42501", `${name}: ${JSON.stringify(result.error)}`);
  console.log(`OK  ${name} ditolak`);
}

function privateRead(result, name) {
  if (result.error) {
    assert.equal(result.error.code, "42501", `${name}: ${JSON.stringify(result.error)}`);
  } else {
    assert.deepEqual(result.data, [], `${name}: seharusnya kosong`);
  }
  console.log(`OK  ${name} tidak dapat dibaca publik`);
}

const links = await supabase.from("lt_links").select("id, label, is_active");
assert.ifError(links.error);
assert.ok(links.data.every((link) => link.is_active), "Link nonaktif tidak boleh terlihat publik");
console.log(`OK  ${links.data.length} link aktif dapat dibaca publik`);

privateRead(await supabase.from("lt_clicks").select("*"), "lt_clicks");
privateRead(await supabase.from("lt_click_stats").select("*"), "lt_click_stats");
privateRead(await supabase.from("lt_admins").select("*"), "lt_admins");

const target = links.data[0];
assert.ok(target, "Diperlukan minimal satu link aktif untuk menguji update");

const inserted = await supabase.from("lt_links").insert({
  group_name: "RLS test",
  label: "RLS test",
  url: "https://www.daffaraihan.my.id",
  is_active: false,
});
denied(inserted, "insert lt_links");

// Tulis nilai yang sama agar data tidak berubah walaupun RLS ternyata salah.
const updated = await supabase
  .from("lt_links")
  .update({ label: target.label })
  .eq("id", target.id);
denied(updated, "update lt_links");

const nonexistent = "00000000-0000-4000-8000-000000000000";
denied(await supabase.from("lt_links").delete().eq("id", nonexistent), "delete lt_links");

const admin = await supabase.rpc("lt_is_admin");
assert.ifError(admin.error);
assert.equal(admin.data, false);
console.log("OK  publik bukan admin");

console.log("Semua uji RLS publik lolos.");
