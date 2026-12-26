import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function Dock() {
  const controls = useRef<HTMLElement>(null);
  useEffect(() => {
    const compact = ScrollTrigger.create({
      start: 140,
      end: () => ScrollTrigger.maxScroll(window) + 1,
      toggleClass: { targets: controls.current!, className: "compact" },
    });
    return () => {
      compact.kill();
    };
  }, []);
  return (
    <aside className="dock" ref={controls}>
      <button
        type="button"
        className="dock-btn"
        id="dock-btn"
        aria-label="Fly a paper plane"
        title="Fly a paper plane"
        aria-expanded="false"
        aria-haspopup="dialog"
      >
        <span aria-hidden="true">&#9654;</span>
        <span className="game-label"> Fly a paper plane</span>
      </button>
      <button
        type="button"
        className="theme-btn"
        id="theme-btn"
        aria-label="Switch to dark mode"
        title="Dark mode"
      >
        <svg className="i-moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8z" />
        </svg>
        <svg className="i-sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </button>
    </aside>
  );
}
