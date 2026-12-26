// Teruskan hanya host asal pengunjung, tanpa cookie atau penyimpanan browser.
const script = `(() => {
  let host = "";
  try {
    if (document.referrer) {
      const url = new URL(document.referrer);
      if (["http:", "https:", "android-app:"].includes(url.protocol)) {
        host = url.hostname.toLowerCase().slice(0, 100);
      }
    }
  } catch {}
  const update = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest('a[href^="/go/"]');
    if (!anchor) return;
    const base = anchor.getAttribute("href").split("?")[0];
    anchor.setAttribute("href", base + "?ref=" + encodeURIComponent(host));
  };
  document.addEventListener("click", update, true);
  document.addEventListener("auxclick", update, true);
  document.addEventListener("contextmenu", update, true);
})();`;

export function ReferrerTracker() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
