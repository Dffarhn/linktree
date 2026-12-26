"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import type { LinkItem } from "@/data/fallback-links";
import { changeLink, saveLink, type ActionState } from "./actions";
import styles from "./admin.module.css";
import { useLanguage } from "@/lib/use-language";
import { englishContent } from "@/lib/i18n";

export type ClickStats = {
  link_id: string;
  clicks_7d: number;
  clicks_30d: number;
  referrers_30d: { referrer_host: string | null; clicks: number }[];
};

export function AdminDashboard({
  links,
  stats,
  statsAvailable,
}: {
  links: LinkItem[];
  stats: ClickStats[];
  statsAvailable: boolean;
}) {
  const { language, locale, t } = useLanguage();
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [message, setMessage] = useState<ActionState>({});
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLElement>(null);
  const statsById = new Map(stats.map((item) => [item.link_id, item]));
  const groups = [...new Set(["Karya", "Lagi dibikin", "Temui saya", ...links.map((l) => l.group_name)])];

  useEffect(() => {
    if (editing) {
      formRef.current?.scrollIntoView({ block: "start" });
      formRef.current?.querySelector<HTMLInputElement>('input[name="label"]')?.focus({ preventScroll: true });
    }
  }, [editing]);

  useEffect(() => {
    if (!message.success) return;
    const timer = window.setTimeout(() => setMessage({}), 4000);
    return () => window.clearTimeout(timer);
  }, [message]);

  function run(task: () => Promise<ActionState>, onSuccess?: () => void) {
    setMessage({});
    startTransition(async () => {
      try {
        const result = await task();
        setMessage(result);
        if (result.success) onSuccess?.();
      } catch {
        setMessage({ error: "Terjadi kesalahan. Muat ulang halaman dan coba lagi." });
      }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(
      () => saveLink({}, form),
      () => {
        setEditing(null);
        setFormVersion((v) => v + 1);
      },
    );
  }

  function operate(link: LinkItem, operation: string) {
    if (
      operation === "delete" &&
      !window.confirm(language === "en"
        ? `Delete link "${englishContent(link.label, link.label_en)}" and all of its click statistics?`
        : `Hapus link "${link.label}" beserta seluruh statistik kliknya?`)
    ) {
      return;
    }
    const form = new FormData();
    form.set("id", link.id);
    form.set("operation", operation);
    run(
      () => changeLink({}, form),
      () => {
        if (operation === "delete" && editing?.id === link.id) {
          setEditing(null);
          setFormVersion((v) => v + 1);
        }
      },
    );
  }

  return (
    <>
      <section ref={formRef} className={`${styles.panel} ${styles.editor}`} aria-labelledby="editor-title">
        <h2 id="editor-title">{editing ? `Edit: ${editing.label}` : t("Tambah link")}</h2>
        <form key={`${editing?.id ?? "new"}-${formVersion}`} onSubmit={submit}>
          <fieldset disabled={pending} className={styles.fieldset}>
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <div className={styles.fields}>
              <label>
                Label
                <input name="label" required maxLength={60} defaultValue={editing?.label ?? ""} />
              </label>
              <label>
                {t("Grup")}
                <input
                  name="group_name"
                  required
                  maxLength={60}
                  list="link-groups"
                  defaultValue={editing?.group_name ?? "Karya"}
                />
                <datalist id="link-groups">
                  {groups.map((group) => (
                    <option key={group} value={group} />
                  ))}
                </datalist>
              </label>
              <label className={styles.full}>
                URL
                <input
                  name="url"
                  required
                  inputMode="url"
                  placeholder={t("https://… atau mailto:…")}
                  defaultValue={editing?.url ?? ""}
                />
              </label>
              <label className={styles.full}>
                {t("Keterangan")}
                <input name="description" maxLength={100} defaultValue={editing?.description ?? ""} />
              </label>
              <details
                className={styles.translations}
                open={Boolean(editing?.label_en || editing?.description_en || editing?.group_name_en)}
              >
                <summary>{t("Terjemahan bahasa Inggris (opsional)")}</summary>
                <div className={styles.fields}>
                  <label>
                    {t("Label bahasa Inggris")}
                    <input name="label_en" maxLength={60} defaultValue={editing?.label_en ?? ""} />
                  </label>
                  <label>
                    {t("Grup bahasa Inggris")}
                    <input name="group_name_en" maxLength={60} defaultValue={editing?.group_name_en ?? ""} />
                  </label>
                  <label className={styles.full}>
                    {t("Keterangan bahasa Inggris")}
                    <input name="description_en" maxLength={100} defaultValue={editing?.description_en ?? ""} />
                  </label>
                </div>
                <p className={styles.muted}>{t("Jika dikosongkan, terjemahan bawaan atau teks asli akan digunakan.")}</p>
              </details>
            </div>
            <div className={styles.checks}>
              <label className={styles.check}>
                <input type="checkbox" name="is_active" defaultChecked={editing?.is_active ?? true} />
                {t("Aktif")}
              </label>
              <label className={styles.check}>
                <input type="checkbox" name="is_featured" defaultChecked={editing?.is_featured ?? false} />
                {t("Unggulan")}
              </label>
            </div>
            <div className={styles.actions}>
              <button type="submit" className={styles.primary}>
                {editing ? t("Simpan perubahan") : t("Tambah link")}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setMessage({});
                  }}
                >
                  {t("Batal")}
                </button>
              )}
            </div>
          </fieldset>
        </form>
        <div aria-live="polite">
          {pending && <p className={styles.notice}>{t("Menyimpan…")}</p>}
          {message.error && (
            <div className={`${styles.error} ${styles.errorToast}`} role="alert">
              <span>{t(message.error)}</span>
              <button type="button" onClick={() => setMessage({})}>
                {t("Tutup")}
              </button>
            </div>
          )}
          {message.success && <p className={styles.success}>{t(message.success)}</p>}
        </div>
      </section>

      <section aria-labelledby="links-title">
        <h2 id="links-title">{t("Daftar link")}</h2>
        <p className={styles.muted}>{t("Urutan diubah di antara link dalam grup dan jenis tampilan yang sama.")}</p>
        {links.length === 0 ? (
          <p className={`${styles.panel} ${styles.spaced}`}>{t("Belum ada link. Tambahkan link pertama melalui formulir.")}</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Link</th>
                <th scope="col">Status</th>
                <th scope="col">{t("7 hari")}</th>
                <th scope="col">{t("30 hari")}</th>
                <th scope="col">{t("Urutan")}</th>
                <th scope="col">{t("Tindakan")}</th>
              </tr>
            </thead>
            <tbody>
              {links.map((link) => {
                const siblings = links.filter(
                  (item) => item.group_name === link.group_name && item.is_featured === link.is_featured,
                );
                const index = siblings.findIndex((item) => item.id === link.id);
                const stat = statsById.get(link.id);
                return (
                  <tr key={link.id}>
                    <td className={styles.linkCell} data-label="Link">
                      <b>{language === "en" ? englishContent(link.label, link.label_en) : link.label}</b>
                      {(link.description || (language === "en" && link.description_en)) && <span className={styles.detail}>{language === "en" ? englishContent(link.description ?? "", link.description_en) : link.description}</span>}
                      <span className={styles.url}>{link.url}</span>
                      <span className={styles.detail}>
                        {language === "en" ? englishContent(link.group_name, link.group_name_en) : link.group_name}
                        {link.is_featured ? " · " + t("Unggulan") : ""}
                      </span>
                    </td>
                    <td data-label="Status">
                      <span className={link.is_active ? styles.active : styles.inactive}>
                        {link.is_active ? t("Aktif") : t("Nonaktif")}
                      </span>
                    </td>
                    <td data-label={t("7 hari")}>
                      {statsAvailable ? Number(stat?.clicks_7d ?? 0).toLocaleString(locale) : "–"}
                    </td>
                    <td data-label={t("30 hari")}>
                      {statsAvailable ? Number(stat?.clicks_30d ?? 0).toLocaleString(locale) : "–"}
                    </td>
                    <td data-label={t("Urutan")}>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          disabled={pending || index === 0}
                          onClick={() => operate(link, "up")}
                          aria-label={`${t("Naikkan")} ${language === "en" ? englishContent(link.label, link.label_en) : link.label}`}
                        >
                          ↑ {t("Naik")}
                        </button>
                        <button
                          type="button"
                          disabled={pending || index === siblings.length - 1}
                          onClick={() => operate(link, "down")}
                          aria-label={`${t("Turunkan")} ${language === "en" ? englishContent(link.label, link.label_en) : link.label}`}
                        >
                          ↓ {t("Turun")}
                        </button>
                      </div>
                    </td>
                    <td data-label={t("Tindakan")}>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => {
                            setEditing(link);
                            setMessage({});
                          }}
                          aria-label={`Edit ${language === "en" ? englishContent(link.label, link.label_en) : link.label}`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => operate(link, link.is_active ? "deactivate" : "activate")}
                          aria-label={`${link.is_active ? t("Nonaktifkan") : t("Aktifkan")} ${language === "en" ? englishContent(link.label, link.label_en) : link.label}`}
                        >
                          {link.is_active ? t("Nonaktifkan") : t("Aktifkan")}
                        </button>
                        <button
                          type="button"
                          className={styles.danger}
                          disabled={pending}
                          onClick={() => operate(link, "delete")}
                          aria-label={`${t("Hapus")} ${language === "en" ? englishContent(link.label, link.label_en) : link.label}`}
                        >
                          {t("Hapus")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
