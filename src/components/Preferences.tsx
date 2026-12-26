import { T } from "./T";

const script = `(() => {
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  let manualTheme = null;
  let lang = "id";
  const titles = {
    "Login Admin · Daffa Raihan": "Admin Login · Daffa Raihan",
    "Halaman tidak ditemukan · Daffa Raihan": "Page not found · Daffa Raihan"
  };
  const descriptions = {
    id: "Daffa Raihan, full-stack developer. Web, backend, dan produk yang dipakai orang.",
    en: "Daffa Raihan, full-stack developer. Web apps, backend systems, and products people use."
  };

  function read() {
    try {
      const t = localStorage.getItem("lt-theme");
      manualTheme = t === "dark" || t === "light" ? t : null;
      lang = localStorage.getItem("lt-lang") === "en" ? "en" : "id";
    } catch {}
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }
  function setAttr(el, name, value) {
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }
  function sync() {
    const theme = root.getAttribute("data-theme");
    document.querySelectorAll("[data-set-theme]").forEach(el => {
      setAttr(el, "aria-pressed", String(el.getAttribute("data-set-theme") === theme));
    });
    document.querySelectorAll("[data-set-lang]").forEach(el => {
      setAttr(el, "aria-pressed", String(el.getAttribute("data-set-lang") === lang));
    });
    document.querySelectorAll("[data-aria-id]").forEach(el => {
      setAttr(el, "aria-label", el.getAttribute(lang === "en" ? "data-aria-en" : "data-aria-id"));
    });
    document.querySelectorAll('meta[name="theme-color"]').forEach(el => {
      el.removeAttribute("media");
      setAttr(el, "content", theme === "dark" ? "#0e0f0c" : "#f2f0e8");
    });
    let baseTitle = document.title;
    for (const id of Object.keys(titles)) {
      if (baseTitle === titles[id]) baseTitle = id;
    }
    const title = lang === "en" && titles[baseTitle] ? titles[baseTitle] : baseTitle;
    if (document.title !== title) document.title = title;
    document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(el => {
      setAttr(el, "content", descriptions[lang]);
    });
    document.querySelectorAll('meta[property="og:locale"]').forEach(el => {
      setAttr(el, "content", lang === "en" ? "en_US" : "id_ID");
    });
  }
  function apply() {
    setAttr(root, "data-theme", manualTheme || (media.matches ? "dark" : "light"));
    setAttr(root, "lang", lang);
    sync();
    window.dispatchEvent(new Event("lt-preferences"));
  }

  read();
  root.setAttribute("data-theme", manualTheme || (media.matches ? "dark" : "light"));
  root.setAttribute("lang", lang);

  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const themeButton = target.closest("[data-set-theme]");
    const langButton = target.closest("[data-set-lang]");
    if (themeButton) {
      manualTheme = themeButton.getAttribute("data-set-theme") === "dark" ? "dark" : "light";
      save("lt-theme", manualTheme);
      apply();
    } else if (langButton) {
      lang = langButton.getAttribute("data-set-lang") === "en" ? "en" : "id";
      save("lt-lang", lang);
      apply();
    }
  });
  media.addEventListener("change", () => { if (!manualTheme) apply(); });
  window.addEventListener("storage", event => {
    if (event.key === "lt-theme" || event.key === "lt-lang" || event.key === null) {
      read();
      apply();
    }
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) { read(); apply(); }
  });

  function start() {
    sync();
    let queued = false;
    new MutationObserver(records => {
      const relevant = records.some(r => r.type === "childList" ||
        (r.target instanceof Element && (r.target.matches('meta[name="theme-color"]') || r.target === root)));
      if (!relevant || queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; sync(); });
    }).observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["media"]
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();`;

export function PreferencesScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

export function Preferences() {
  return (
    <div className="preferences">
      <div
        className="preference-group"
        role="group"
        aria-label="Bahasa"
        data-aria-id="Bahasa"
        data-aria-en="Language"
        suppressHydrationWarning
      >
        <button
          type="button"
          data-set-lang="id"
          lang="id"
          aria-label="ID – Bahasa Indonesia"
          aria-pressed="true"
          suppressHydrationWarning
        >
          ID
        </button>
        <button
          type="button"
          data-set-lang="en"
          lang="en"
          aria-label="EN – English"
          aria-pressed="false"
          suppressHydrationWarning
        >
          EN
        </button>
      </div>
      <div
        className="preference-group"
        role="group"
        aria-label="Tema"
        data-aria-id="Tema"
        data-aria-en="Theme"
        suppressHydrationWarning
      >
        <button type="button" data-set-theme="light" aria-pressed="true" suppressHydrationWarning>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
          </svg>
          <T>Terang</T>
        </button>
        <button type="button" data-set-theme="dark" aria-pressed="false" suppressHydrationWarning>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
          </svg>
          <T>Gelap</T>
        </button>
      </div>
    </div>
  );
}
