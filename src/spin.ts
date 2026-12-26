import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Rotate in the horizontal plane, then project the corners into the original
// isometric view. The vertical edges stay upright through the entire turn.
function plateRenderer(plate: SVGSVGElement) {
  const top = plate.querySelector<SVGGElement>(".rotor")!;
  const walls = plate.querySelectorAll<SVGPathElement>(".wall");
  const lights = plate.querySelector<SVGGElement>(".lights")!;
  return (turn: number) => {
    const angle = turn * Math.PI * 2;
    const x = 111 * Math.cos(angle),
      y = 111 * Math.sin(angle);
    const corners = [
      [y, -x],
      [x, y],
      [-y, x],
      [-x, -y],
    ];
    top.setAttribute("transform", "rotate(" + turn * 360 + ")");
    for (let i = 0; i < 4; i++) {
      const [a, b] = corners[i],
        [c, d] = corners[(i + 1) % 4];
      const dx = a - c,
        dy = (b - d) * 0.485;
      const wall = walls[i];
      // Only faces whose outward normal points towards the viewer are visible.
      if (dx <= 0) {
        wall.setAttribute("d", "");
        if (i === 2) lights.style.visibility = "hidden";
        continue;
      }
      const left = 120 + c,
        edgeY = 60 + d * 0.485;
      wall.setAttribute("d", `M${left} ${edgeY}l${dx} ${dy}v12l${-dx} ${-dy}Z`);
      if (i === 2) {
        lights.style.visibility = "visible";
        lights.setAttribute(
          "transform",
          `matrix(${dx / 111} ${dy / 111} 0 1 ${left} ${edgeY + 4})`,
        );
      }
    }
  };
}

export function animatePlates() {
  const stack = document.querySelector<HTMLElement>("#skills .stack")!;
  const items = Array.from(
    stack.querySelectorAll<HTMLElement>(".layer"),
    (row, index) => {
      const plate = row.querySelector<SVGSVGElement>(".plate")!;
      return {
        row,
        plate,
        icon: plate.querySelector<SVGGElement>(".plate-symbol")!,
        render: plateRenderer(plate),
        direction: index % 2 === 0 ? -1 : 1,
        offset: 0,
      };
    },
  );
  const state = { turns: 0, closure: 0 };
  const position = () => {
    for (const item of items) {
      const y = item.offset * state.closure;
      item.row.style.setProperty("--drop", y + "px");
      // Shift the lower symbols toward the visible front half as the plates overlap.
      const shift = item === items[0] ? 0 : state.closure;
      item.icon.setAttribute(
        "transform",
        "translate(" +
          shift * 17 +
          " " +
          shift * 17 +
          ") scale(" +
          (1.16 - 0.29 * shift) +
          ")",
      );
    }
  };
  const measure = () => {
    // The labels stay in normal flow. Measure only on resize, not during the spin.
    const bounds = stack.getBoundingClientRect();
    const middle = (items.length - 1) / 2;
    const gap = items[0].plate.getBoundingClientRect().width * 0.25;
    items.forEach((item, i) => {
      const r = item.row.getBoundingClientRect();
      item.offset =
        bounds.top +
        bounds.height / 2 +
        (i - middle) * gap -
        (r.top + r.height / 2);
    });
    position();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(stack);
  observer.observe(items[0].plate);
  measure();
  const motion = gsap.matchMedia();
  motion.add(
    {
      moving: "(prefers-reduced-motion:no-preference)",
      still: "(prefers-reduced-motion:reduce)",
    },
    (context) => {
      const render = () =>
        items.forEach((item) => item.render(item.direction * state.turns));
      if (context.conditions?.still) {
        state.closure = 1;
        state.turns = 0;
        position();
        render();
        return;
      }
      // Drive both tracks from the same scroll progress, including on reversal.
      const timeline = gsap
        .timeline({
          scrollTrigger: {
            trigger: stack,
            start: "clamp(top 96%)",
            end: "clamp(top 32%)",
            scrub: true,
          },
        })
        .fromTo(
          state,
          { turns: 0 },
          { turns: 3, duration: 2.6, ease: "power2.out", onUpdate: render },
          0,
        )
        .fromTo(
          state,
          { closure: 0 },
          {
            closure: 1,
            duration: 1.65,
            ease: "power2.inOut",
            onUpdate: position,
          },
          0.93,
        );
      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
      };
    },
  );
  return () => {
    observer.disconnect();
    motion.revert();
    items.forEach((item) => {
      item.row.style.removeProperty("--drop");
      item.icon.setAttribute("transform", "scale(1.16)");
      item.render(0);
    });
  };
}
