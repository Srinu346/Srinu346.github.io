import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

const roles = [
  "Software Engineer",
  "Full-stack developer",
  "Backend engineer",
  "Open-source contributor",
];

export function Role() {
  const label = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const text = label.current!,
      layer = canvas.current!,
      ctx = layer.getContext("2d", { willReadFrequently: true })!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion:no-preference)", () => {
      let index = 0;
      const state = { time: 0 };
      let particles: {
        x: number;
        y: number;
        delay: number;
        speed: number;
        fall: number;
      }[] = [];
      // Sample the actual letter shapes only once per title, on a small canvas.
      function sample() {
        const style = getComputedStyle(text);
        ctx.clearRect(0, 0, layer.width, layer.height);
        ctx.font =
          style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
        ctx.textBaseline = "middle";
        ctx.fillStyle = style.color;
        ctx.fillText(text.textContent!, 0, 14);
        const pixels = ctx.getImageData(0, 0, 260, 30).data;
        particles = [];
        for (let y = 0; y < 30; y++)
          for (let x = 0; x < 260; x++) {
            if (pixels[(y * 260 + x) * 4 + 3] > 65)
              particles.push({
                x,
                y,
                delay: x * 0.001 + Math.random() * 0.1,
                speed: 90 + Math.random() * 130,
                fall: 7 + Math.random() * 17,
              });
          }
      }
      function draw() {
        ctx.clearRect(0, 0, layer.width, layer.height);
        for (const p of particles) {
          const t = Math.max(0, state.time - p.delay),
            wind = Math.max(0, (t - 0.34) * 1.6);
          ctx.globalAlpha = Math.max(0, 1 - wind * 1.4);
          ctx.fillRect(
            p.x + wind * wind * p.speed + Math.sin(t * 12 + p.y) * t * 4,
            p.y + p.fall * Math.min(1, t * t * 6) - wind * wind * 38,
            1.25,
            1.25,
          );
        }
        ctx.globalAlpha = 1;
      }
      const cycle = gsap
        .timeline({ repeat: -1, repeatDelay: 2.6, delay: 2.6 })
        .call(sample)
        .set(text, { opacity: 0 })
        .fromTo(
          state,
          { time: 0 },
          { time: 1.2, duration: 1.22, ease: "none", onUpdate: draw },
        )
        .call(() => {
          ctx.clearRect(0, 0, layer.width, layer.height);
          text.textContent = roles[++index % roles.length];
        })
        .fromTo(
          text,
          { opacity: 0, y: 5, clipPath: "inset(0 100% 0 0)" },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0 0% 0 0)",
            duration: 0.48,
            ease: "power2.out",
            immediateRender: false,
          },
        );
      const observer = new IntersectionObserver(([entry]) => {
        cycle.paused(!entry.isIntersecting);
      });
      observer.observe(text.parentElement!);
      return () => {
        observer.disconnect();
        ctx.clearRect(0, 0, layer.width, layer.height);
        text.textContent = roles[0];
      };
    });
    return () => media.revert();
  }, []);
  return (
    <span className="role">
      <span ref={label}>{roles[0]}</span>
      <canvas aria-hidden="true" width="460" height="60" ref={canvas} />
    </span>
  );
}

