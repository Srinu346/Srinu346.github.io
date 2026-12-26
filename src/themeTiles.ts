import { gsap } from "gsap";

type Theme = "dark" | "light";
let complete: (() => void) | undefined;

// Freeze only the visible parts. The real page stays in place throughout the flip.
function visibleParts(height: number) {
  const parts: { node: HTMLElement; top: number; bottom: number }[] = [];
  for (const item of document.querySelectorAll<HTMLElement>(
    "#root nav, #root .scene, #root .contact, #root .dock, #root footer",
  )) {
    const rect = item.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > height) continue;
    const copy = item.cloneNode(true) as HTMLElement;
    // Keep the theme snapshots lightweight. Only the live heading needs physics.
    const heading = copy.querySelector(".air-title");
    if (heading) heading.textContent = heading.getAttribute("aria-label");
    if (item.matches("nav,.dock")) {
      parts.push({ node: copy, top: rect.top - 20, bottom: rect.bottom + 20 });
      continue;
    }
    const frame = document.createElement("div");
    Object.assign(frame.style, {
      position: "absolute",
      top: rect.top + "px",
      left: rect.left + "px",
      width: rect.width + "px",
    });
    if (item.matches(".scene")) {
      frame.dataset.section = item.parentElement!.id;
      copy.style.position = "relative";
      copy.style.top = "0";
    }
    if (item.matches(".contact")) frame.className = "tile-contact";
    if (item.matches("footer")) copy.style.margin = "0";
    frame.append(copy);
    parts.push({ node: frame, top: rect.top - 10, bottom: rect.bottom + 10 });
  }
  return parts;
}

export function switchTiles(button: HTMLElement, next: Theme) {
  complete?.();
  const root = document.documentElement;
  const previous: Theme = root.dataset.theme === "dark" ? "dark" : "light";
  const width = root.clientWidth,
    height = window.innerHeight;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || previous === next || !width || !height) {
    root.dataset.theme = next;
    return;
  }
  const box = button.getBoundingClientRect();
  const originX = box.left + box.width / 2,
    originY = box.top + box.height / 2;
  const side = Math.max(90, Math.sqrt((width * height) / 38));
  const layer = document.createElement("div");
  layer.className = "tile-wave";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const parts = visibleParts(height);
  const ash = document.querySelector<HTMLCanvasElement>("#root .role canvas");
  const pieces = [];
  // Clip the page into concentric, staggered arc segments around the switch.
  const limit = Math.hypot(
    Math.max(originX, width - originX),
    Math.max(originY, height - originY),
  );
  const tau = 2 * Math.PI;
  for (let ring = 0; ring * side < limit; ring++) {
    const inner = ring * side,
      outer = inner + side;
    const count =
      ring === 0 ? 2 : Math.ceil((tau * (inner + side * 0.5)) / (side * 1.55));
    const step = tau / count;
    for (let i = 0; i < count; i++) {
      const start = (i + (ring % 2) * 0.45) * step;

      const samples = Math.ceil((step * outer) / 10);
      const points: [number, number][] = [];
      for (const radius of [outer + 0.65, Math.max(0, inner - 0.65)]) {
        for (let k = 0; k <= samples; k++) {
          const a =
            start -
            0.004 +
            (step + 0.008) * (radius > inner ? k / samples : 1 - k / samples);
          points.push([
            originX + radius * Math.cos(a),
            originY + radius * Math.sin(a),
          ]);
        }
      }
      const xs = points.map((p) => p[0]),
        ys = points.map((p) => p[1]);
      const x = Math.max(0, Math.floor(Math.min(...xs))),
        right = Math.min(width, Math.ceil(Math.max(...xs)));
      const y = Math.max(0, Math.floor(Math.min(...ys))),
        bottom = Math.min(height, Math.ceil(Math.max(...ys)));
      if (right <= x || bottom <= y) continue;
      const clip =
        "polygon(" +
        points
          .map(
            ([px, py]) =>
              (px - x).toFixed(2) + "px " + (py - y).toFixed(2) + "px",
          )
          .join(",") +
        ")";
      const cell = document.createElement("div");
      cell.className = "theme-piece";
      Object.assign(cell.style, {
        clipPath: clip,
        left: x + "px",
        top: y + "px",
        width: right - x + "px",
        height: bottom - y + "px",
      });
      const page = document.createElement("div");
      page.className = "tile-pane";
      page.dataset.theme = previous;
      Object.assign(page.style, {
        width: width + "px",
        height: height + "px",
        left: -x + "px",
        top: -y + "px",
      });
      for (const part of parts)
        if (part.top < bottom && part.bottom > y)
          page.append(part.node.cloneNode(true));
      if (ash)
        page
          .querySelector<HTMLCanvasElement>(".role canvas")
          ?.getContext("2d")
          ?.drawImage(ash, 0, 0);
      cell.append(page);
      layer.append(cell);
      const dx = (x + right) / 2 - originX,
        dy = (y + bottom) / 2 - originY;
      pieces.push({
        cell,
        page,
        dx,
        dy,
        distance: inner + side * (i / count) * 0.32,
      });
    }
  }
  pieces.sort((a, b) => a.distance - b.distance);
  const max = pieces.at(-1)!.distance || 1;
  const timeline = gsap.timeline({ paused: true });
  const abort = new AbortController();
  function finish() {
    abort.abort();
    timeline.kill();
    layer.remove();
    complete = undefined;
  }
  complete = finish;
  for (const event of [
    "scroll",
    "resize",
    "pagehide",
    "keydown",
    "pointerdown",
  ])
    window.addEventListener(event, finish, {
      passive: true,
      signal: abort.signal,
    });
  reduced.addEventListener("change", finish, { signal: abort.signal });
  const start = pieces[0].distance;
  pieces.forEach(({ cell, page, dx, dy, distance }, index) => {
    // Radial travel with a tiny rank delay to break ties in the same ring.
    const at =
      (0.82 * (distance - start)) / max + (0.14 * index) / pieces.length;
    const angle = Math.atan2(dy, dx);
    const axis = Math.abs(dx) > Math.abs(dy) ? "rotateY" : "rotateX";
    const sign = axis === "rotateY" ? (dx < 0 ? -1 : 1) : dy > 0 ? -1 : 1;
    const tilt = (index % 2 ? 1 : -1) * 2.5;
    const turn = (degrees: number, size: number, shift: number, spin: number) =>
      "perspective(540px) translate3d(" +
      shift * Math.cos(angle) +
      "px," +
      shift * Math.sin(angle) +
      "px,0) rotate(" +
      spin +
      "deg) " +
      axis +
      "(" +
      sign * degrees +
      "deg) scale(" +
      size +
      ")";
    const progress = { value: 0 };
    // Use a single GSAP clock so the face swap and rotation cannot drift apart.
    timeline.to(
      progress,
      {
        value: 1,
        duration: 0.49,
        ease: "none",
        onUpdate() {
          const t = progress.value;
          if (t >= 1) {
            cell.style.transform = "";
            cell.classList.remove("fracture");
            if (page.dataset.theme !== next) page.dataset.theme = next;
            return;
          }
          const theme = t < 0.5 ? previous : next;
          if (page.dataset.theme !== theme) page.dataset.theme = theme;
          cell.classList.toggle("fracture", t < 0.32);
          const impact = Math.min(1, t / 0.16);
          const lift = Math.sin(Math.PI * t);
          const turnAngle =
            t < 0.16
              ? -6 * impact
              : t < 0.5
                ? -6 + 96 * ((t - 0.16) / 0.34) ** 1.5
                : -90 * ((1 - t) * 2) ** 1.8;
          cell.style.transform = turn(
            turnAngle,
            1 - 0.09 * lift,
            5 * lift,
            tilt * lift,
          );
        },
      },
      at,
    );
  });
  document.body.append(layer);
  root.dataset.theme = next;
  timeline.eventCallback("onComplete", finish);
  requestAnimationFrame(() => {
    if (!abort.signal.aborted) timeline.play();
  });
}
