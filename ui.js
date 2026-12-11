// Theme switch (light or dark) and an animated cursor. Both are optional extras.
(function () {
  const root = document.documentElement;

  /* ---------- theme ---------- */
  const btn = document.getElementById("theme-btn");
  function label() {
    const dark = root.dataset.theme === "dark";
    if (btn) {
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      btn.title = dark ? "Light mode" : "Dark mode";
    }
  }
  label();
  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.classList.add("theme-fade");
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
      label();
      setTimeout(() => root.classList.remove("theme-fade"), 450);
    });
  }
  // follow the system setting until the visitor picks one
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (err) { /* ignore */ }
    if (!saved) { root.dataset.theme = e.matches ? "dark" : "light"; label(); }
  });

  /* ---------- cursor ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || calm) return;

  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  document.body.append(ring, dot);
  root.classList.add("has-cursor");

  let mx = -100, my = -100, rx = -100, ry = -100, seen = false;
  const HOVER = "a, button, [role='button'], summary, label, input, textarea, select, .sim-stage";

  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; rx = mx; ry = my; root.classList.add("cursor-on"); }
    const t = e.target instanceof Element ? e.target : null;
    ring.classList.toggle("hover", !!(t && t.closest(HOVER)));
  }, { passive: true });
  document.addEventListener("mouseleave", () => root.classList.remove("cursor-on"));
  document.addEventListener("mouseenter", () => { if (seen) root.classList.add("cursor-on"); });
  addEventListener("mousedown", () => ring.classList.add("down"));
  addEventListener("mouseup", () => ring.classList.remove("down"));
  addEventListener("click", (e) => {
    const p = document.createElement("div");
    p.className = "cursor-pulse";
    p.style.left = e.clientX + "px";
    p.style.top = e.clientY + "px";
    document.body.append(p);
    setTimeout(() => p.remove(), 600);
  });

  (function tick() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.transform = "translate(" + mx + "px," + my + "px)";
    ring.style.transform = "translate(" + rx + "px," + ry + "px)";
    requestAnimationFrame(tick);
  })();
})();
