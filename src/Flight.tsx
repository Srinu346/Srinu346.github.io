import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
export function Flight({ leg }: { leg: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(document.documentElement.clientWidth);
  const small = width < 640,
    first = leg === 0,
    last = leg === 3;
  const w = width,
    h = small ? 120 : 174;
  const bend = Math.min(95, w * 0.125);
  const d = first
    ? `M ${w * 0.19} ${h * 0.61} C ${w * 0.36} ${h * 0.74} ${w * 0.4} 4 ${w * 0.61} 45 S ${w * 0.83} ${h * 0.92} ${w + 48} 22`
    : `M ${w * 0.08} ${h * 0.67} C ${w * 0.12} ${h * 0.85} ${w * 0.29} 30 ${w * 0.45} 48 c ${bend * 1.4} 15 ${bend * 0.65} ${h * 0.61} 0 ${h * 0.33} S ${w * 0.62} 2 ${w * 0.73} 39 Q ${w * 0.85} ${h * 0.6} ${last ? w * 0.88 : w + 50} ${last ? h * 0.72 : h * 0.33}`;
  useLayoutEffect(() => {
    const update = () => setWidth(document.documentElement.clientWidth);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useLayoutEffect(() => {
    const el = root.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.set(el.querySelector(".craft"), {
        x: first ? w * 0.19 : w * 0.08,
        y: h * (first ? 0.61 : 0.67),
        rotation: first ? -7 : 0,
      });
      // Drive only the illustration. Page position always follows native scroll.
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: first ? "clamp(center 86%)" : "clamp(top bottom)",
          end: "clamp(bottom 12%)",
          scrub: 0.24,
          invalidateOnRefresh: true,
        },
      });
      timeline
        .to(
          el.querySelector(".craft"),
          { motionPath: { path: d, autoRotate: true }, duration: 1 },
          0,
        )
        .fromTo(
          el.querySelector(".thread"),
          { opacity: 0 },
          { opacity: 0.46, duration: 0.32 },
          0,
        )
        .fromTo(
          el.querySelector(".paper"),
          { scale: first ? 0.85 : 0.62, transformOrigin: "50% 50%" },
          { scale: 1.12, duration: 0.43, ease: "sine.inOut" },
          0,
        )
        .to(
          el.querySelector(".paper"),
          { scale: last ? 0.7 : 0.84, duration: 0.5, ease: "sine.inOut" },
          0.5,
        )
        .fromTo(
          el.querySelector(".thread"),
          { opacity: 0.46 },
          {
            opacity: last ? 0.28 : 0.08,
            duration: 0.33,
            immediateRender: false,
          },
          0.67,
        );
    });
    return () => {
      media.revert();
    };
  }, [width]);
  return (
    <div
      className={"crossing leg" + leg}
      ref={root}
      style={{
        transform:
          leg === 1 ? "translateX(-50%) scaleX(-1)" : "translateX(-50%)",
      }}
      aria-hidden="true"
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <path
          className="thread"
          d={d}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeDasharray="4 8"
        />
      </svg>
      <div className="craft">
        <svg width="80" height="80" viewBox="-40 -40 80 80">
          <g transform={small ? "scale(.58)" : "scale(.89)"}>
            <g className="paper">
              <g shapeRendering="crispEdges">
                <path
                  fill="#eaf1ff"
                  d="M-32 -20h12v4h12v4H4v4h12v4h16v4h-50v-4h-4v-4h-4v-4h-4v-4h-2z"
                />
                <path
                  fill="#90abfa"
                  d="M-18 0h50v4H16v4H4v4H-8v4h-12v4h-12v-4h4v-4h4V8h4V4h2z"
                />
                <path fill="#526cbb" d="M-18 0h42v3H0v3h-12v4h-10V6h4z" />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
