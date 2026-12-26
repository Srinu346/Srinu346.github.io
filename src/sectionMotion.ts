import { gsap } from "gsap";

// Re-arm after the card leaves the viewport. A short change of scroll
// direction inside a card must never interrupt reading it.
function arrival(trigger: HTMLElement) {
  return gsap.timeline({
    defaults: { duration: 0.6, ease: "power3.out" },
    scrollTrigger: {
      trigger,
      start: "clamp(top 92%)",
      end: "bottom 8%",
      toggleActions: "play complete none reset",
      fastScrollEnd: true,
    },
  });
}

export function animateSections() {
  gsap.utils.toArray<HTMLElement>("#services .svc").forEach((row) => {
    const icon = row.querySelector<SVGSVGElement>(".svc-icon")!;
    const lines = icon.querySelectorAll<SVGGeometryElement>(
      "path,rect,ellipse,circle",
    );
    lines.forEach((shape) => shape.setAttribute("pathLength", "1"));
    arrival(row)
      .from(
        icon,
        {
          scale: 0.75,
          opacity: 0,
          transformOrigin: "center",
          ease: "back.out(1.3)",
        },
        0,
      )
      .fromTo(
        lines,
        { strokeDasharray: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          stagger: 0.045,
          duration: 0.8,
          ease: "power2.inOut",
        },
        0,
      )
      .from(row.querySelector("h3"), { x: -22, opacity: 0 }, 0.08)
      .from(
        row.querySelectorAll(".svc-text p"),
        { y: 16, opacity: 0, stagger: 0.12 },
        0.16,
      );
  });

  gsap.utils
    .toArray<HTMLElement>("#projects article")
    .forEach((card, index) => {
      const shot = card.querySelector<HTMLElement>(".shot");
      const tl = arrival(card);
      const offset =
        shot || matchMedia("(max-width:940px)").matches
          ? 0
          : (index - document.querySelectorAll(".cases .case").length) * 0.09;
      tl.from(card, { y: 30, opacity: 0, duration: 0.7 }, offset);
      if (shot) {
        const reversed = card.classList.contains("flip");
        tl.from(
          shot,
          { x: reversed ? 18 : -18, opacity: 0, duration: 0.65 },
          0.08,
        )
          .from(
            shot.querySelectorAll(".shot-bar i"),
            { scale: 0, stagger: 0.07, duration: 0.32, ease: "back.out(1.6)" },
            0.2,
          )
          .from(
            shot.querySelector(".shot-view"),
            {
              clipPath: reversed ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)",
              duration: 0.85,
              ease: "power3.inOut",
              clearProps: "clipPath",
            },
            0.12,
          );
      }
      // On stacked layouts the body may enter well after the image.
      const body = card.querySelector<HTMLElement>(".body");
      const content = body ? arrival(body) : tl;
      content
        .from(card.querySelector("h3"), { y: 14, opacity: 0 }, offset + 0.14)
        .from(
          card.querySelectorAll(".points li, p"),
          {
            x: shot ? 14 : 0,
            y: shot ? 0 : 10,
            opacity: 0,
            stagger: 0.105,
            duration: 0.48,
          },
          offset + 0.26,
        )
        .from(
          card.querySelectorAll(".chips li, .links a"),
          {
            y: 9,
            opacity: 0,
            stagger: 0.038,
            duration: 0.38,
            ease: "power2.out",
          },
          offset + (shot ? 0.59 : 0.4),
        );
    });
}
