import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

// The hangar roof sits at (264, 32) in the 320 by 60 airport drawing.
export function Skylark({ companion = false } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bird = ref.current!;
    const sky = bird.parentElement!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const xTo = gsap.quickTo(bird, "x", {
        duration: 0.85,
        ease: "power2.out",
      });
      const yTo = gsap.quickTo(bird, "y", {
        duration: 0.58,
        ease: "power2.out",
      });
      let visible = companion,
        width = 0,
        height = 0,
        homeX = 0,
        homeY = 0;
      function measureHome() {
        const box = sky.getBoundingClientRect();
        width = box.width;
        height = box.height;
        if (companion) {
          homeX = box.left + bird.offsetLeft;
          homeY = box.top + bird.offsetTop;
          land();
        }
      }
      const measure = new ResizeObserver(measureHome);
      measure.observe(sky);
      if (companion) window.addEventListener("resize", measureHome);
      const rest = gsap
        .delayedCall(0.9, () => bird.classList.remove("flying"))
        .pause();
      function land() {
        if (!bird.classList.contains("flying")) return;
        bird.classList.toggle("right", Number(gsap.getProperty(bird, "x")) < 0);
        xTo(0);
        yTo(0);
        rest.restart(true);
      }
      const idle = gsap.delayedCall(1.65, land).pause();
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) land();
      });
      if (!companion) observer.observe(sky);
      function follow(e: PointerEvent) {
        if (
          !visible ||
          !width ||
          document.body.classList.contains("sim-open") ||
          (!companion && document.querySelector(".dock .companion"))
        )
          return;
        if (
          companion &&
          e.target instanceof Element &&
          sky.contains(e.target)
        ) {
          land();
          return;
        }
        const target = companion
          ? e.clientX + (e.clientX > innerWidth - 75 ? -40 : 40) - homeX
          : Math.max(30, Math.min(width - 30, e.clientX)) - width * 0.825;
        const dx = target - Number(gsap.getProperty(bird, "x"));
        if (Math.abs(dx) > 6) bird.classList.toggle("right", dx > 0);
        bird.classList.add("flying");
        rest.pause();
        xTo(target);
        yTo(
          companion
            ? e.clientY + (e.clientY < 72 ? 54 : -12) - homeY
            : height * ((0.29 * e.clientY) / innerHeight - 0.39),
        );
        idle.restart(true);
      }
      window.addEventListener("pointermove", follow, { passive: true });
      if (companion)
        window.addEventListener("pointerdown", follow, { passive: true });
      // A finger leaving the screen is a tap. Let the idle timer finish the trip.
      function leave(event: PointerEvent) {
        if (event.pointerType !== "touch") land();
      }
      document.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", follow);
        window.removeEventListener("pointerdown", follow);
        window.removeEventListener("resize", measureHome);
        document.removeEventListener("pointerleave", leave);
        observer.disconnect();
        measure.disconnect();
        bird.classList.remove("flying", "right");
      };
    });
    return () => media.revert();
  }, [companion]);
  return (
    <div
      className={companion ? "skylark companion" : "skylark"}
      ref={ref}
      aria-hidden="true"
    >
      <BirdIcon />
    </div>
  );
}

export function BirdIcon() {
  return (
    <svg viewBox="0 0 23 18" shapeRendering="crispEdges">
      <path fill="#b66527" d="M7 14h2v3H6v1h4v-4h3v3h-1v1h4v-1h-1v-3z" />
      <path
        fill="#263155"
        d="M5 3h2V2h7v2h2v4h2v2h4v3h-3v1h-3v2H7v-1H5v-2H4V9H1V7h2V6h1V4h1z"
      />
      <path fill="#ffbb39" d="M6 4h2V3h5v2h2v5h2v2h3v1h-5v2H7v-1H6v-2H5V5h1z" />
      <path fill="#fff2be" d="M5 8h5v3h2v4H7v-1H6v-2H5z" />
      <path fill="#182040" d="M7 5h2v3H7z" />
      <path fill="#ed8234" d="M1 7h4v2H1z" />
      <path fill="#536fdb" d="M4 10h11V9h3v1h3v2h-4v-1h-2v1H4z" />
      <path fill="#9dbfff" d="M5 10h6v1H5z" />
      <g className="wing">
        <path fill="#a55527" d="M11 10h6v2h1v2h-7z" />
        <path fill="#ffda65" d="M11 10h5v1h1v2h-6z" />
      </g>
    </svg>
  );
}
