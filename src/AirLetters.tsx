import { Fragment, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

const title = "I design and build web products for early-stage teams.";

export function AirLetters() {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const heading = ref.current!;
    const letters = Array.from(heading.querySelectorAll<HTMLElement>(".glyph"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let held: HTMLElement | null = null;
    let pointer = -1,
      startX = 0,
      startY = 0;

    // Float uses the inner span. Drag and return use a separate GSAP transform,
    // so the resting baseline never depends on the last pointer position.
    function settle(node: HTMLElement) {
      gsap.to(node, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        overwrite: true,
        duration: reduced.matches ? 0 : 0.95,
        ease: "elastic.out(1,0.42)",
        clearProps: "transform",
      });
    }
    function release(event?: PointerEvent) {
      if (!held || (event && event.pointerId !== pointer)) return;
      const node = held;
      held = null;
      if (node.hasPointerCapture(pointer)) node.releasePointerCapture(pointer);
      node.classList.remove("held");
      settle(node);
    }
    for (const node of letters) {
      node.addEventListener(
        "pointerenter",
        (e) => {
          if (
            held ||
            e.pointerType === "touch" ||
            reduced.matches ||
            gsap.isTweening(node)
          )
            return;
          gsap.to(node, {
            y: -5,
            scale: 1.08,
            duration: 0.18,
            ease: "power2.out",
          });
        },
        options,
      );
      node.addEventListener(
        "pointerleave",
        () => {
          if (node !== held && !reduced.matches && !held) settle(node);
        },
        options,
      );
      node.addEventListener(
        "pointerdown",
        (e) => {
          if (held || e.button !== 0 || !e.isPrimary) return;
          e.preventDefault();
          node.setPointerCapture(e.pointerId);
          pointer = e.pointerId;
          held = node;
          gsap.killTweensOf(node);
          startX = e.pageX - Number(gsap.getProperty(node, "x"));
          startY = e.pageY - Number(gsap.getProperty(node, "y"));
          node.classList.add("held");
          gsap.set(node, { scale: reduced.matches ? 1 : 1.17 });
        },
        options,
      );
    }
    heading.addEventListener(
      "pointermove",
      (e) => {
        if (!held || e.pointerId !== pointer) return;
        const x = e.pageX - startX,
          y = e.pageY - startY;
        gsap.set(held, {
          x,
          y,
          rotation: reduced.matches ? 0 : Math.tanh(x / 100) * 14,
        });
      },
      options,
    );
    for (const type of [
      "pointerup",
      "pointercancel",
      "lostpointercapture",
    ] as const)
      heading.addEventListener(type, release, options);
    window.addEventListener("blur", () => release(), options);
    const observer = new IntersectionObserver(([entry]) => {
      heading.classList.toggle("in-view", entry.isIntersecting);
      if (!entry.isIntersecting) release();
    });
    observer.observe(heading);
    return () => {
      listeners.abort();
      observer.disconnect();
      gsap.killTweensOf(letters);
    };
  }, []);
  let index = 0;
  return (
    <h1 className="air-title" ref={ref} aria-label={title}>
      {title.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="air-word" aria-hidden="true">
            {Array.from(word, (letter, j) => (
              <span className="glyph" key={j}>
                <span style={{ animationDelay: -0.19 * index++ + "s" }}>
                  {letter}
                </span>
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}
