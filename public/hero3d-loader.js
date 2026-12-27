// Memuat adegan 3D setelah halaman selesai, supaya tidak memperlambat tampilan awal.
// Dilewati saat hemat data aktif; gambar garis di hero tetap tampil.
(() => {
  const start = () => {
    const stage = document.getElementById("hero3d");
    if (!stage || navigator.connection?.saveData) return;
    import("/hero3d.js")
      .then((m) => m.mount(stage))
      .catch(() => stage.classList.remove("is-ready"));
  };
  const idle = () => (window.requestIdleCallback ?? setTimeout)(start);
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
})();
