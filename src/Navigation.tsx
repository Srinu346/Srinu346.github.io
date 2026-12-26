import { useLayoutEffect, useState, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const sections = ["About", "Services", "Projects", "Skills", "Contact"];
export function Navigation({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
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
    const bar = document.querySelector<HTMLElement>(".bar")!;
    const origin = document.querySelector<HTMLElement>(".name-origin")!;
    const signature = bar.querySelector<HTMLElement>(".signature")!;
    const menu = bar.querySelector<HTMLElement>("#menu")!;
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Measure the untransformed endpoints only when layout changes.
    function measure() {
      const rect = origin.getBoundingClientRect();
      const box = bar.getBoundingClientRect();
      origin.parentElement!.style.setProperty(
        "--clearance",
        box.left + signature.offsetLeft + signature.offsetWidth - rect.right + "px",
      );
      signature.style.setProperty(
        "--dx",
        rect.left - box.left - signature.offsetLeft + "px",
      );
      signature.style.setProperty(
        "--dy",
        rect.top +
          scrollY +
          rect.height / 2 -
          bar.parentElement!.offsetTop -
          bar.offsetHeight / 2 -
          1 +
          "px",
      );
      signature.style.setProperty(
        "--ratio",
        String(rect.width / signature.offsetWidth),
      );
      menu.style.setProperty(
        "--center",
        (bar.clientWidth - menu.offsetWidth) / 2 - menu.offsetLeft + "px",
      );
    }
    function paint({ progress }: ScrollTrigger) {
      const t = reduced.matches ? Number(progress >= 0.55) : progress;
      root.style.setProperty("--travel", String(t));
      root.classList.toggle("nav-docked", t >= 0.5);
    }
    const dock = ScrollTrigger.create({
      start: 0,
      end: () =>
        Math.max(124, origin.getBoundingClientRect().top + scrollY - 24),
      onRefresh(self) {
        measure();
        paint(self);
      },
      onUpdate: paint,
    });
    measure();
    paint(dock);
    const observer = new ResizeObserver(measure);
    observer.observe(origin);
    observer.observe(bar);
    observer.observe(signature);
    observer.observe(menu);
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => {
      observer.disconnect();
      dock.kill();
      root.style.removeProperty("--travel");
      root.classList.remove("nav-docked");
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
