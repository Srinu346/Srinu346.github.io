import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BirdIcon, Skylark } from "./Skylark";
export function Dock() {
  const controls = useRef<HTMLElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const [companion, setCompanion] = useState(false);
  useEffect(() => {
    function update(self: ScrollTrigger) {
      ring.current?.setAttribute(
        "stroke-dashoffset",
        String(100 * (1 - self.progress)),
      );
    }
    const progress = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: update,
      onRefresh: update,
    });
    update(progress);
    const compact = ScrollTrigger.create({
      start: 140,
      end: () => ScrollTrigger.maxScroll(window) + 1,
      toggleClass: { targets: controls.current!, className: "compact" },
    });
    return () => {
      progress.kill();
      compact.kill();
    };
  }, []);
  return (
    <aside className="dock" ref={controls} aria-label="Page controls">
      {companion && <Skylark companion />}
      <a className="dock-top" href="#top" aria-label="Back to top">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="17" stroke="currentColor" opacity=".2" />
          <circle
            ref={ring}
            cx="20"
            cy="20"
            r="17"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset="100"
            transform="rotate(-90 20 20)"
          />
          <path d="M20 28V12m-7 7 7-7 7 7" stroke="currentColor" />
        </svg>
      </a>
      <button
        type="button"
        className="dock-btn"
        id="dock-btn"
        aria-label="Fly a paper plane"
        aria-expanded="false"
        aria-haspopup="dialog"
      >
        <span aria-hidden="true">&#9654;</span>
        <span className="game-label"> Fly a paper plane</span>
      </button>
      <button
        type="button"
        className="bird-btn"
        aria-label={companion ? "Send bird home" : "Call pixel bird"}
        aria-pressed={companion}
        onClick={() => setCompanion(!companion)}
      >
        <BirdIcon />
      </button>
      <button
        type="button"
        className="theme-btn"
        id="theme-btn"
        aria-label="Switch to dark mode"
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
