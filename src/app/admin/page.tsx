import type { Metadata } from "next";
import { Bi, T } from "@/components/T";
import { redirect } from "next/navigation";
import type { LinkItem } from "@/data/fallback-links";
import { LINK_COLUMNS } from "@/lib/links";
import { getAdmin } from "@/lib/supabase/server";
import { logout } from "./actions";
import styles from "./admin.module.css";
import { AdminDashboard, type ClickStats } from "./AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin · Daffa Raihan",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await getAdmin();
  if (admin.status === "anonymous") redirect("/admin/login");
  if (admin.status === "forbidden") redirect("/admin/login?error=forbidden");

  if (admin.status !== "admin") {
    return (
      <main className={styles.admin} data-admin="">
        <div className={styles.panel}>
          <h1><T>Admin tidak tersedia</T></h1>
          <p className={styles.error} role="alert">
            <T>Supabase tidak dapat dihubungi atau belum dikonfigurasi. Coba lagi nanti.</T>
          </p>
          <a className={styles.link} href="/">
            <T>Kembali ke halaman utama</T>
          </a>
        </div>
      </main>
    );
  }

  const [linksResult, statsResult] = await Promise.all([
    admin.supabase
      .from("lt_links")
      .select(LINK_COLUMNS)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
    admin.supabase.from("lt_click_stats").select("link_id, clicks_7d, clicks_30d, referrers_30d"),
  ]);

  const links = (linksResult.data ?? []) as unknown as LinkItem[];
  const stats = (statsResult.data ?? []) as ClickStats[];

  const total7 = stats.reduce((sum, item) => sum + Number(item.clicks_7d), 0);
  const total30 = stats.reduce((sum, item) => sum + Number(item.clicks_30d), 0);
  const referrers = new Map<string, number>();
  for (const item of stats) {
    for (const ref of item.referrers_30d ?? []) {
      const name = ref.referrer_host || "Langsung / tidak diketahui";
      referrers.set(name, (referrers.get(name) ?? 0) + Number(ref.clicks));
    }
  }
  const topReferrers = [...referrers.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10);

  return (
    <main className={styles.admin} data-admin="">
      <header className={styles.header}>
        <div>
          <h1><T>Kelola Link</T></h1>
          <p className={styles.muted}>{admin.user.email}</p>
        </div>
        <div className={styles.actions}>
          <a className={styles.button} href="/">
            <T>Lihat halaman</T>
          </a>
          <form action={logout}>
            <button type="submit"><T>Keluar</T></button>
          </form>
        </div>
      </header>

      {statsResult.error ? (
        <p className={styles.error} role="alert">
          <T>Statistik gagal dimuat. Muat ulang halaman untuk mencoba lagi.</T>
        </p>
      ) : (
        <section aria-labelledby="stats-title">
          <h2 id="stats-title"><T>Statistik klik</T></h2>
          <div className={styles.stats}>
            <div className={styles.panel}>
              <span className={styles.muted}><T>7 hari terakhir</T></span>
              <strong className={styles.number}><Bi id={total7.toLocaleString("id-ID")} en={total7.toLocaleString("en-US")} /></strong>
            </div>
            <div className={styles.panel}>
              <span className={styles.muted}><T>30 hari terakhir</T></span>
              <strong className={styles.number}><Bi id={total30.toLocaleString("id-ID")} en={total30.toLocaleString("en-US")} /></strong>
            </div>
            <div className={styles.panel}>
              <h3><T>Sumber referrer teratas (30 hari)</T></h3>
              {topReferrers.length ? (
                <ol className={styles.referrers}>
                  {topReferrers.map(([host, count]) => (
                    <li key={host}>
                      <span>{host === "Langsung / tidak diketahui" ? <T>Langsung / tidak diketahui</T> : host}</span>
                      <b><Bi id={count.toLocaleString("id-ID")} en={count.toLocaleString("en-US")} /></b>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className={styles.muted}><T>Belum ada klik.</T></p>
              )}
            </div>
          </div>
        </section>
      )}

      {linksResult.error ? (
        <p className={styles.error} role="alert">
          <T>Daftar link gagal dimuat. Muat ulang halaman untuk mencoba lagi.</T>
        </p>
      ) : (
        <AdminDashboard links={links} stats={stats} statsAvailable={!statsResult.error} />
      )}
    </main>
  );
}
