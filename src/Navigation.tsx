import { useEffect, useState, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const sections = ["About", "Services", "Projects", "Skills", "Contact"];
export function Navigation({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // ScrollTrigger caches the chapter edges. No layout reads per scroll frame.
    const trackers = sections.map((name, index) =>
      ScrollTrigger.create({
        trigger: "#" + name.toLowerCase(),
        start: "clamp(top 38%)",
        end: "bottom top",
        onEnter: () => setActive(index),
        onLeaveBack: () => setActive(Math.max(0, index - 1)),
      }),
    );
    const dock = ScrollTrigger.create({
      start: 24,
      end: () => ScrollTrigger.maxScroll(window) + 1,
      toggleClass: {
        targets: document.documentElement,
        className: "nav-docked",
      },
    });
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => {
      dock.kill();
      trackers.forEach((tracker) => tracker.kill());
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <nav
      aria-label="Main"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="bar">
        <a
          className="signature"
          href="#top"
          onClick={() => setOpen(false)}
          aria-label={name + " — Back to top"}
        >
          {name}
        </a>
        <button
          className="toggle"
          ref={button}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close ×" : "Menu ☰"}
        </button>
        <div id="menu" className={open ? "opened" : ""}>
          {sections.map((title, i) => (
            <a
              key={title}
              aria-current={i === active ? "location" : undefined}
              href={"#" + title.toLowerCase()}
              onClick={() => setOpen(false)}
            >
              {title}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
