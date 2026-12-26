import type { Metadata } from "next";
import { T } from "@/components/T";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/supabase/server";
import { logout } from "../actions";
import styles from "../admin.module.css";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login Admin · Daffa Raihan",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const admin = await getAdmin();
  if (admin.status === "admin") redirect("/admin");
  const params = await searchParams;

  return (
    <main className={`${styles.admin} ${styles.login}`} data-admin="" data-admin-login="">
      <section className={styles.panel}>
        <h1><T>Login Admin</T></h1>
        <p className={styles.muted}><T>Masuk untuk mengelola link Daffa Raihan.</T></p>
        {admin.status === "forbidden" || params.error === "forbidden" ? (
          <p className={styles.error} role="alert">
            <T>Akun ini tidak memiliki akses admin.</T>
          </p>
        ) : null}
        {admin.status === "unavailable" ? (
          <p className={styles.error} role="alert">
            <T>Supabase tidak dapat dihubungi atau belum dikonfigurasi.</T>
          </p>
        ) : null}
        <LoginForm />
        {admin.status === "forbidden" && (
          <form action={logout} className={styles.spaced}>
            <button type="submit"><T>Keluar</T></button>
          </form>
        )}
        <p className={styles.spaced}>
          <a className={styles.link} href="/">
            <T>Kembali ke halaman utama</T>
          </a>
        </p>
      </section>
    </main>
  );
}
