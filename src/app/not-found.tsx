import type { Metadata } from "next";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan · Daffa Raihan",
};

export default function NotFound() {
  return (
    <main>
      <section className="hero not-found">
        <div className="top">
          <span className="mono">DR</span>
          <span>404</span>
        </div>
        <h1><T>Halaman tidak ditemukan.</T></h1>
        <p><T>Alamat yang kamu buka tidak tersedia atau sudah dipindahkan.</T></p>
      </section>
      <a className="press row" href="/">
        <span>
          <b><T>Kembali ke halaman utama</T></b>
        </span>
        <span className="go" aria-hidden="true">
          →
        </span>
      </a>
    </main>
  );
}
