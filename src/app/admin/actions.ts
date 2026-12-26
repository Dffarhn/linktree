"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAllowedUrl, isUuid } from "@/lib/links";
import { getSupabaseConfig } from "@/lib/supabase/public";
import { createSessionClient, getAdmin } from "@/lib/supabase/server";

export type ActionState = {
  error?: string;
  success?: string;
};

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function length(value: string) {
  return [...value].length;
}

export async function login(_previous: ActionState, form: FormData): Promise<ActionState> {
  const email = field(form, "email");
  const passwordValue = form.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";
  if (!email || !password) return { error: "Isi email dan password." };
  if (!getSupabaseConfig()) return { error: "Supabase belum dikonfigurasi." };

  try {
    const supabase = await createSessionClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { error: "Login gagal. Periksa email dan password, lalu coba lagi." };
    }
    const admin = await supabase.rpc("lt_is_admin");
    if (admin.error || admin.data !== true) {
      await supabase.auth.signOut({ scope: "local" });
      return {
        error: admin.error
          ? "Tidak dapat memeriksa akses admin. Coba lagi."
          : "Akun ini tidak memiliki akses admin.",
      };
    }
  } catch {
    return { error: "Tidak dapat menghubungi server. Coba lagi." };
  }
  redirect("/admin");
}

export async function logout() {
  if (getSupabaseConfig()) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/admin/login");
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/lt-home");
  revalidatePath("/admin");
}

const denied: ActionState = { error: "Akses ditolak. Silakan login sebagai admin." };

export async function saveLink(_previous: ActionState, form: FormData): Promise<ActionState> {
  const admin = await getAdmin();
  if (admin.status !== "admin") return denied;

  const id = field(form, "id");
  const group_name = field(form, "group_name");
  const label = field(form, "label");
  const description = field(form, "description") || null;
  const label_en = field(form, "label_en") || null;
  const description_en = field(form, "description_en") || null;
  const group_name_en = field(form, "group_name_en") || null;
  const url = field(form, "url");
  const is_featured = form.get("is_featured") === "on";
  const is_active = form.get("is_active") === "on";

  if (id && !isUuid(id)) return { error: "ID link tidak valid." };
  if (!group_name || length(group_name) > 60) {
    return { error: "Grup harus berisi 1–60 karakter." };
  }
  if (!label || length(label) > 60) return { error: "Label harus berisi 1–60 karakter." };
  if (description && length(description) > 100) {
    return { error: "Keterangan maksimal 100 karakter." };
  }
  if (!isAllowedUrl(url) && !(url === "TODO" && !is_active)) {
    return { error: "URL harus diawali https:// atau mailto: dan valid." };
  }
  if (
    (label_en && length(label_en) > 60) ||
    (group_name_en && length(group_name_en) > 60) ||
    (description_en && length(description_en) > 100)
  ) {
    return { error: "Terjemahan bahasa Inggris terlalu panjang." };
  }

  try {
    const values = {
      group_name,
      label,
      description,
      url,
      is_featured,
      is_active,
      ...(form.has("label_en") ? { label_en, description_en, group_name_en } : {}),
    };
    if (id) {
      const { data, error } = await admin.supabase
        .from("lt_links")
        .update(values)
        .eq("id", id)
        .select("id");
      if (error || !data?.length) return { error: "Link gagal disimpan. Muat ulang halaman dan coba lagi." };
    } else {
      const last = await admin.supabase
        .from("lt_links")
        .select("position")
        .order("position", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (last.error) return { error: "Link gagal ditambahkan. Coba lagi." };
      const { error } = await admin.supabase
        .from("lt_links")
        .insert({ ...values, position: (last.data?.position ?? 0) + 1 });
      if (error) return { error: "Link gagal ditambahkan. Coba lagi." };
    }
  } catch {
    return { error: "Tidak dapat menghubungi server. Coba lagi." };
  }

  refresh();
  return { success: id ? "Link berhasil diperbarui." : "Link berhasil ditambahkan." };
}

export async function changeLink(_previous: ActionState, form: FormData): Promise<ActionState> {
  const admin = await getAdmin();
  if (admin.status !== "admin") return denied;

  const id = field(form, "id");
  const operation = field(form, "operation");
  if (!isUuid(id)) return { error: "ID link tidak valid." };

  try {
    if (operation === "up" || operation === "down") {
      const { error } = await admin.supabase.rpc("lt_move_link", {
        p_id: id,
        p_direction: operation,
      });
      if (error) return { error: "Urutan gagal diubah. Coba lagi." };
    } else if (operation === "activate" || operation === "deactivate") {
      const { data, error } = await admin.supabase
        .from("lt_links")
        .update({ is_active: operation === "activate" })
        .eq("id", id)
        .select("id");
      if (error?.code === "23514") {
        return { error: "Isi URL yang valid sebelum mengaktifkan link ini." };
      }
      if (error || !data?.length) return { error: "Status link gagal diubah. Coba lagi." };
    } else if (operation === "delete") {
      const { data, error } = await admin.supabase
        .from("lt_links")
        .delete()
        .eq("id", id)
        .select("id");
      if (error || !data?.length) return { error: "Link gagal dihapus. Coba lagi." };
    } else {
      return { error: "Tindakan tidak dikenal." };
    }
  } catch {
    return { error: "Tidak dapat menghubungi server. Coba lagi." };
  }

  refresh();
  return { success: operation === "delete" ? "Link berhasil dihapus." : "Perubahan berhasil disimpan." };
}
