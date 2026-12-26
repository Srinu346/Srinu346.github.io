import { switchTiles } from "./themeTiles";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function startUtilities() {
  // Theme switch (light or dark) and an animated cursor. Both are optional extras.
  (function () {
    const root = document.documentElement;

    /* ---------- theme ---------- */
    const btn = document.getElementById("theme-btn");
    function label() {
      const dark = root.dataset.theme === "dark";
      if (btn) {
        btn.setAttribute(
          "aria-label",
          dark ? "Switch to light mode" : "Switch to dark mode",
        );
        btn.title = dark ? "Light mode" : "Dark mode";
      }
    }
    label();
    if (btn) {
      btn.addEventListener("click", () => {
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        switchTiles(btn, next);
        try {
          localStorage.setItem("theme", next);
        } catch (e) {
          /* storage unavailable */
        }
        label();
      });
    }
    // follow the system setting until the visitor picks one
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", (e) => {
      let saved = null;
      try {
        saved = localStorage.getItem("theme");
      } catch (err) {
        /* ignore */
      }
      if (!saved) {
        root.dataset.theme = e.matches ? "dark" : "light";
        label();
      }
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

    let mx = -100,
      my = -100,
      rx = -100,
      ry = -100,
      seen = false;
    const HOVER =
      "a, button, [role='button'], summary, label, input, textarea, select, .sim-stage";

    addEventListener(
      "mousemove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!moving) {
          moving = true;
          requestAnimationFrame(follow);
        }
        if (!seen) {
          seen = true;
          rx = mx;
          ry = my;
          root.classList.add("cursor-on");
        }
        const t = e.target instanceof Element ? e.target : null;
        ring.classList.toggle("hover", !!(t && t.closest(HOVER)));
      },
      { passive: true },
    );
    document.addEventListener("mouseleave", () =>
      root.classList.remove("cursor-on"),
    );
    document.addEventListener("mouseenter", () => {
      if (seen) root.classList.add("cursor-on");
    });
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

    let moving = false;
    function follow() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      moving = Math.abs(mx - rx) + Math.abs(my - ry) > 0.1;
      if (moving) requestAnimationFrame(follow);
    }
  })();

  function initCopy() {
    const button = document.querySelector("#copy-email");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.email);
        button.textContent = "Copied";
      } catch {
        button.textContent = button.dataset.email;
      }
      setTimeout(() => {
        button.textContent = "Copy address";
      }, 2200);
    });
  }

  function initClock() {
    const el = document.getElementById("ist-clock");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const tick = () => {
      el.textContent = fmt.format(new Date()).toUpperCase();
    };
    tick();
    setInterval(tick, 1000);
  }

  // Optional analytics events. They only fire when a Google Analytics ID is set in index.html.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a, button");
    if (!el || !window.gtag) return;
    if (el.matches('a[href^="mailto:"]')) gtag("event", "contact_email");
    else if (el.matches('a[href$=".pdf"]')) gtag("event", "resume_open");
    else if (el.matches('a[href*="x.com"]')) gtag("event", "contact_x");
    else if (el.id === "copy-email") gtag("event", "copy_contact");
    else if (el.id === "dock-btn") gtag("event", "game_open");
    else if (el.closest("nav"))
      gtag("event", "menu_nav", { target: el.getAttribute("href") });
  });

  initClock();
  initCopy();
  // Keep pointer feedback independent of the scrolling page.
  (function () {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    /* Magnetic buttons */
    if (fine) {
      document.querySelectorAll(".btn").forEach((b) => {
        const xTo = gsap.quickTo(b, "x", {
          duration: 0.5,
          ease: "power3.out",
        });
        const yTo = gsap.quickTo(b, "y", {
          duration: 0.5,
          ease: "power3.out",
        });
        b.addEventListener("mousemove", (e) => {
          const r = b.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.3);
          yTo((e.clientY - r.top - r.height / 2) * 0.4);
        });
        b.addEventListener("mouseleave", () => {
          gsap.to(b, {
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "elastic.out(1, 0.4)",
            overwrite: "auto",
          });
        });
      });
    }

    ScrollTrigger.refresh();
  })();
}
