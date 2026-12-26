import { animatePlates } from "./spin";
import { animateSections } from "./sectionMotion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function effects() {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion:no-preference)", () => {
    const root = document.documentElement;
    const intro = root.classList.contains("has-intro");
    if (intro) {
      const done = () => {
        root.classList.remove("has-intro");
        try {
          sessionStorage.setItem("intro-seen", "1");
        } catch {}
        ScrollTrigger.refresh();
      };
      const tl = gsap.timeline({ onComplete: done });
      tl.from(".intro-name,.intro-role", {
        y: 14,
        opacity: 0,
        stagger: 0.12,
        duration: 0.45,
      })
        .to(
          "#intro-plane",
          {
            motionPath: {
              path: document.querySelector<SVGPathElement>("#intro-path")!,
              autoRotate: true,
            },
            ease: "power1.inOut",
            duration: 1.6,
          },
          0,
        )
        .fromTo(
          "#intro-reveal",
          { strokeDasharray: 1200, strokeDashoffset: 1200 },
          { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" },
          0,
        )
        .to(
          ".intro",
          { yPercent: -100, duration: 0.65, ease: "power3.inOut" },
          1.3,
        );
      document
        .querySelector(".intro")!
        .addEventListener("click", () => tl.progress(1), { once: true });
    }
    gsap.from(".about > :not(.horizon,.eyebrow)", {
      y: 14,
      opacity: 0,
      duration: 0.58,
      stagger: 0.07,
      ease: "power2.out",
      delay: intro ? 1.6 : 0,
    });
    // Each tween runs only while its own content crosses the lower viewport.
    const sections = gsap.utils.toArray<HTMLElement>(
      "main h2,.layer dd,.contact .lead,.contact .actions,.contact .place",
    );
    sections.forEach((row) => {
      const heading = row.matches("h2");
      gsap.from(row, {
        opacity: heading ? 0.25 : 0.4,
        y: heading ? 16 : 22,
        ease: "power1.out",
        scrollTrigger: {
          trigger: row,
          start: "clamp(top bottom)",
          end: "clamp(top 69%)",
          scrub: 0.16,
        },
      });
    });
    animateSections();
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  const stopPlates = animatePlates();
  return () => {
    stopPlates();
    media.revert();
  };
}
