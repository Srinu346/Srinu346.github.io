const nav = document.querySelector(".nav");
const menuBtn = document.querySelector(".menu-btn");
const overlay = document.querySelector(".overlay");
const links = [...overlay.querySelectorAll(".overlay-links a")];
const sections = links.map((a) => document.querySelector(a.hash));
const cells = [...document.querySelectorAll(".flap-cell")];
const flapGate = document.querySelector(".flap-gate");
const flapSr = document.querySelector(".flap-sr");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
let current = -1;

// Split-flap board: each letter flips through the alphabet before settling on the section name
function setFlap(word) {
  word = word.toUpperCase().padEnd(cells.length, " ");
  cells.forEach((cell, i) => {
    const goal = word[i];
    clearInterval(cell.timer);
    if (calm) { cell.textContent = goal; return; }
    let n = 0;
    const turns = 3 + i * 2 + Math.floor(Math.random() * 3);
    cell.timer = setInterval(() => {
      cell.classList.remove("flip");
      void cell.offsetWidth;
      cell.classList.add("flip");
      if (n++ >= turns) { cell.textContent = goal; clearInterval(cell.timer); return; }
      cell.textContent = ABC[Math.floor(Math.random() * 26)];
    }, 55);
  });
}

function whereAmI() {
  nav.classList.toggle("scrolled", scrollY > 8);
  let cur = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = sections.length - 1;
  if (cur === current) return;
  current = cur;
  setFlap(links[cur].dataset.word);
  flapGate.textContent = "A" + (cur + 1);
  flapSr.textContent = "Now at " + links[cur].dataset.word;
  links.forEach((a, i) => {
    a.querySelector(".st").textContent = i === cur ? "Boarding" : i < cur ? "Departed" : "On time";
    if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", whereAmI, { passive: true });
addEventListener("resize", whereAmI);
whereAmI();

// Full-screen menu
const ovTime = document.querySelector(".ov-time");
const setMenu = (open, viaKeyboard) => {
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.querySelector(".lbl").textContent = open ? "Close" : "Menu";
  overlay.setAttribute("aria-hidden", String(!open));
  overlay.inert = !open;
  if (open) {
    if (ovTime) ovTime.textContent = "Local time " + new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date()) + " IST";
    if (viaKeyboard) setTimeout(() => links[0].focus({ preventScroll: true }), 350);
  }
};
menuBtn.addEventListener("click", (e) => setMenu(!document.body.classList.contains("menu-open"), e.detail === 0));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); }
});
overlay.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// If the animation library fails to load, the page stays fully readable.
const animate = window.gsap && window.ScrollTrigger && !matchMedia("(prefers-reduced-motion: reduce)").matches;

const root = document.documentElement;
const introOn = animate && root.classList.contains("has-intro");
const INTRO = introOn ? 2.1 : 0; // seconds before the first section animates in

if (animate) {
  gsap.registerPlugin(ScrollTrigger);
  if (introOn) playIntro();
  initReveals();
  initTyping();
  initPlane();
  initProgress();
  if (INTRO) gsap.from(".nav", { y: -70, opacity: 0, duration: 0.7, ease: "power3.out", delay: INTRO + 0.4 });
} else {
  root.classList.remove("has-intro");
}
// If anything stops the intro from finishing, never leave the page covered.
setTimeout(() => root.classList.remove("has-intro"), 7000);
initCopy();
initClock();

function initReveals() {
  gsap.utils.toArray("[data-rise]").forEach((el) => {
    const first = !!el.closest("#about");
    gsap.from(el, {
      opacity: 0, y: first ? 28 : 16, duration: first ? 0.9 : 0.6, ease: "power3.out",
      delay: first ? INTRO + (el.matches("h1") ? 0.1 : el.matches(".lead") ? 0.25 : el.matches(".actions") ? 0.4 : 0) : 0,
      scrollTrigger: { trigger: el, start: "top 92%" }
    });
  });
}

// A paper plane flies across a dark screen, then the screen lifts away like a curtain.
function playIntro() {
  const intro = document.querySelector(".intro");
  const path = document.getElementById("intro-path");
  const planeEl = document.getElementById("intro-plane");
  const len = path.getTotalLength();
  const state = { p: 0 };
  const reveal = document.getElementById("intro-reveal");
  reveal.style.strokeDasharray = len + " " + len;
  const place = () => {
    reveal.style.strokeDashoffset = String(len * (1 - state.p));
    const at = path.getPointAtLength(state.p * len);
    const ahead = path.getPointAtLength(Math.min(len, state.p * len + 2));
    const deg = Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180 / Math.PI;
    planeEl.setAttribute("transform", "translate(" + at.x + " " + at.y + ") rotate(" + deg + ")");
  };
  place();
  const done = () => {
    root.classList.remove("has-intro");
    try { sessionStorage.setItem("intro-seen", "1"); } catch (e) { /* ignore */ }
    ScrollTrigger.refresh();
  };
  const tl = gsap.timeline({ onComplete: done });
  tl.from(".intro-name", { y: 26, opacity: 0, duration: 0.7, ease: "power3.out" }, 0.1)
    .from(".intro-role", { y: 16, opacity: 0, duration: 0.6, ease: "power3.out" }, 0.35)
    .to(state, { p: 1, duration: 1.9, ease: "power1.inOut", onUpdate: place }, 0.15)
    .to(intro, { yPercent: -100, duration: 0.8, ease: "power4.inOut" }, 1.7);
  const skip = () => { tl.timeScale(5); };
  intro.addEventListener("click", skip);
  addEventListener("keydown", skip, { once: true });
}

// A thin bar along the top shows how far down the page you are.
function initProgress() {
  const bar = document.querySelector(".progress");
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
  };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();
}

// The plane takes off below About, does a landing and takeoff on every section, and parks at the end
function initPlane() {
  const SVG = "http://www.w3.org/2000/svg";
  const svg = document.querySelector(".trail");
  const line = svg.querySelector(".trail-line");
  const reveal = svg.querySelector(".trail-reveal");
  const field = svg.querySelector(".runways");
  const mask = svg.querySelector("mask");
  const plane = document.querySelector(".plane");
  let keys = [], legs = [], strips = [], total = 0, current = 0, direction = 1;
  const gauge = document.querySelector(".gauge");
  let level = 0;
  gauge.classList.add("on");

  // Altitude depends on how far along the path the nearest runway is
  function updateGauge() {
    let away = Infinity, nearest;
    for (const s of strips) {
      const gap = Math.max(s.start - current, current - s.end, 0);
      if (gap < away) { away = gap; nearest = s; }
    }
    const t = Math.min(1, away / 500);
    const next = t * t * (3 - 2 * t);
    const feet = Math.round(next * 100) * 100;
    let phase = gauge.querySelector(".phase").textContent;
    if (feet === 0) phase = "On ground";
    else if (feet === 10000) phase = "Cruising";
    else if (next > level + 0.001) phase = "Climbing";
    else if (next < level - 0.001) phase = "Descending";
    level = next;
    const set = (sel, text) => {
      const el = gauge.querySelector(sel);
      if (el.textContent !== text) el.textContent = text;
    };
    set(".alt", `${feet.toLocaleString("en-US")} ft`);
    set(".phase", phase);
    set(".where", nearest.name);
    gauge.style.setProperty("--level", next.toFixed(3));
  }

  const topOf = (sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY;

  function drawRunway(x1, x2, y, label) {
    const make = (tag, attrs, parent) => {
      const el = document.createElementNS(SVG, tag);
      for (const key in attrs) el.setAttribute(key, attrs[key]);
      parent.append(el);
      return el;
    };
    const from = Math.min(x1, x2), width = Math.abs(x2 - x1);
    const group = make("g", { class: "runway" }, field);
    make("rect", { x: from, y, width, height: 14, rx: 4 }, group);
    make("line", { x1: from + 10, x2: from + width - 10, y1: y + 7, y2: y + 7 }, group);
    make("text", { x: from + width / 2, y: y + 30 }, group).textContent = label;
    return group;
  }

  function build() {
    svg.style.height = "0";
    const W = document.documentElement.clientWidth;
    const H = document.body.offsetHeight;
    const vh = innerHeight;
    const small = W < 720;
    svg.style.height = `${H}px`;
    mask.setAttribute("x", 0); mask.setAttribute("y", 0);
    mask.setAttribute("width", W); mask.setAttribute("height", H);

    // Vertical legs run down the middle of the side margins, clear of the text
    const main = document.querySelector("main");
    const gutter = (W - main.offsetWidth) / 2 + parseFloat(getComputedStyle(main).paddingLeft);
    const left = gutter / 2, right = W - left;
    const loop = Math.min(30, W * 0.045);
    const sway = Math.min(14, gutter * 0.25);
    const wheels = plane.offsetWidth * 0.3 + 2; // plane centre to ground

    // Points marked "ground" are where the wheels are down
    const heroY = topOf(".horizon") + document.querySelector(".horizon").offsetHeight - 50 - wheels;
    const startX = W * 0.2, liftX = W * 0.48;
    const points = [
      { x: startX, y: heroY, ground: true },
      { x: liftX, y: heroY, ground: true },
      { x: right, y: heroY - 100 },
    ];
    const stops = [];
    let x = right;
    const sections = [["#services", "RWY A2 · SERVICES"],
      ["#projects", "RWY A3 · PROJECTS"], ["#skills", "RWY A4 · SKILLS"]];
    const bottomOf = (sel) => topOf(sel) + document.querySelector(sel).offsetHeight;
    for (const [sel, label] of sections) {
      const y = bottomOf(sel) - (small ? 70 : 80); // below the section content
      const high = y - (small ? 52 : 70);
      const next = x === right ? left : right;
      const at = (f) => x + (next - x) * f;
      const first = points.length;
      points.push(
        { x, y: high },
        { x: at(0.28), y: high },
        { x: at(0.43), y, ground: true },  // touchdown
        { x: at(0.67), y, ground: true },  // liftoff
        { x: at(0.82), y: high },
        { x: next, y: high },
      );
      stops.push({ first, y, label, from: at(0.39), to: at(0.72) });
      x = next;
    }
    // Contact is the last stop: the plane parks below the form
    const landY = bottomOf("#contact") - (small ? 70 : 80);
    const side = x === right ? -1 : 1;
    const landX = x + side * (right - left) * (small ? 0.35 : 0.6);
    points.push({ x, y: landY }, { x: landX, y: landY, ground: true });
    const last = points.length - 1;

    // Draw the path, noting the length at which each point is reached
    let d = `M ${points[0].x} ${points[0].y}`;
    let pen = points[0];
    const reached = [0];
    const curl = (to, plain) => {
      const dx = to.x - pen.x, dy = to.y - pen.y;
      if (!plain && Math.abs(dy) < 1 && Math.abs(dx) > loop * 5) {
        // loop-the-loop on the way in
        const s = Math.sign(dx) * loop, cx = pen.x + dx / 2, y = pen.y;
        d += ` L ${cx} ${y} C ${cx + s * 1.7} ${y}, ${cx + s} ${y - 2 * loop}, ${cx} ${y - 2 * loop}`;
        d += ` C ${cx - s} ${y - 2 * loop}, ${cx - s * 1.7} ${y}, ${cx} ${y}`;
      } else if (!plain && Math.abs(dx) < 1 && Math.abs(dy) >= 150) {
        const count = Math.floor(Math.abs(dy) / 150);
        const h = dy / count;
        for (let n = 0; n < count; n++) {
          const y = pen.y + h * n, bend = pen.x + (n % 2 ? -sway : sway);
          d += ` C ${bend} ${y + h / 3}, ${bend} ${y + h * 2 / 3}, ${pen.x} ${y + h}`;
        }
      }
      d += ` L ${to.x} ${to.y}`;
      pen = to;
    };
    const lengthOf = () => { line.setAttribute("d", d); return line.getTotalLength(); };
    for (let i = 1; i <= last; i++) {
      const p = points[i], prev = points[i - 1], next = points[i + 1];
      const rolling = p.ground && prev.ground;
      if (!next) {
        curl(p, true);
        reached.push(lengthOf());
        break;
      }
      const toward = (q) => {
        const dist = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const r = Math.min(46, dist / 2);
        return { x: p.x + (q.x - p.x) / dist * r, y: p.y + (q.y - p.y) / dist * r };
      };
      const a = toward(prev), b = toward(next);
      curl(a, rolling);
      d += ` Q ${p.x} ${p.y} ${b.x} ${b.y}`;
      pen = b;
      reached.push(lengthOf());
    }

    reveal.setAttribute("d", d);
    total = line.getTotalLength();
    reveal.style.strokeDasharray = total;

    // which way each stretch heads, so the plane stays the right way up
    legs = [];
    for (let i = 1; i <= last; i++) {
      const side = Math.sign(Math.round(points[i].x - points[i - 1].x));
      if (side) legs.push({ from: reached[i - 1], side });
    }

    // Runways, each with the stretch of flight spent on it
    field.replaceChildren();
    const strip = (from, to, y, label, start, end) => {
      const name = label.split("· ").pop().toLowerCase();
      strips.push({ el: drawRunway(from, to, y + wheels, label), start, end, name: name[0].toUpperCase() + name.slice(1) });
    };
    strips = [];
    strip(startX - 50, liftX + 10, heroY, "RWY A1 · TAKEOFF", 0, reached[1]);
    for (const s of stops) strip(s.from, s.to, s.y, s.label, reached[s.first + 2] - 25, reached[s.first + 3] - 35);
    strip(landX - side * 100, landX + side * 60, landY, "RWY A5 · CONTACT", total - 60, total);

    // Keyframes of [scroll position, distance flown]
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    keys = [[0, 0]];
    const add = (scroll, len) => {
      const before = keys[keys.length - 1][0];
      keys.push([Math.min(maxScroll, Math.max(before + 1, scroll)), len]);
    };
    add(vh * 0.07, reached[1]);
    add(vh * 0.18, reached[2]);
    for (const s of stops) {
      const here = Math.min(s.y - vh * 0.55, maxScroll - vh * 0.4);
      add(here - vh * 0.28, reached[s.first]);
      add(here - vh * 0.1, reached[s.first + 2] - 25);
      add(here + vh * 0.14, reached[s.first + 3] - 35);
      add(here + vh * 0.26, reached[s.first + 5]);
    }
    add(maxScroll - vh * 0.12, reached[last - 1]);
    keys.push([maxScroll, total]);
  }

  function targetLength() {
    const s = Math.max(0, scrollY);
    for (let i = 1; i < keys.length; i++) {
      const [s1, l1] = keys[i], [s0, l0] = keys[i - 1];
      if (s <= s1) return l0 + (l1 - l0) * Math.min(1, (s - s0) / (s1 - s0 || 1));
    }
    return total;
  }

  function render() {
    const target = targetLength();
    current += (target - current) * 0.09;
    if (Math.abs(target - current) < 0.5) current = target;
    if (target > current + 2) direction = 1;
    if (target < current - 2) direction = -1;
    if (current < 30) direction = 1; // face forward again once back at the start

    const p = line.getPointAtLength(current);
    const a = line.getPointAtLength(Math.max(0, current - 14));
    const b = line.getPointAtLength(Math.min(total, current + 14));
    let angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;

    // 1 with wheels down, 0 once airborne
    let ground = 0;
    for (const s of strips) {
      const away = Math.max(s.start - current, current - s.end, 0);
      const here = Math.max(0, 1 - away / 70);
      s.el.classList.toggle("active", here > 0.5);
      ground = Math.max(ground, here);
    }

    let flip = 1;
    for (const leg of legs) if (current >= leg.from) flip = leg.side;
    const parked = current >= total - 60;
    if (direction < 0 && !parked) { angle += 180; flip = -flip; }

    // The plane looks bigger in the air and settles flat on the runway
    const size = 1.12 - ground * 0.17;
    plane.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${angle}deg) scale(${size}, ${size * flip * (1 - ground * 0.18)})`;
    plane.style.visibility = "visible";
    plane.classList.toggle("landed", ground > 0.6);
    reveal.style.strokeDashoffset = total - current;
    updateGauge();
  }

  const rebuild = () => { build(); current = Math.min(current, total); };
  new ResizeObserver(rebuild).observe(document.querySelector("main"));
  addEventListener("resize", rebuild);
  build();
  gsap.from(plane, { opacity: 0, duration: 0.6, delay: 0.8 + INTRO });
  gsap.ticker.add(render);
}

function initCopy() {
  const button = document.querySelector("#copy-email");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      button.textContent = "Copied";
    } catch {
      button.textContent = button.dataset.email;
    }
    setTimeout(() => { button.textContent = "Copy address"; }, 2200);
  });
}

function initClock() {
  const el = document.getElementById("ist-clock");
  if (!el) return;
  const fmt = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true
  });
  const tick = () => { el.textContent = fmt.format(new Date()).toUpperCase(); };
  tick();
  setInterval(tick, 1000);
}

// Optional analytics events. They only fire when a Google Analytics ID is set in index.html.
document.addEventListener("click", (e) => {
  const el = e.target.closest("a, button");
  if (!el || !window.gtag) return;
  if (el.matches('a[href^="mailto:"]')) gtag("event", "contact_email");
  else if (el.matches('a[href$=".pdf"]')) gtag("event", "resume_open");
  else if (el.matches('a[href*="x.com"]')) gtag("event", "contact_x");
  else if (el.id === "copy-email") gtag("event", "copy_contact");
  else if (el.id === "dock-btn") gtag("event", "game_open");
  else if (el.closest(".overlay")) gtag("event", "menu_nav", { target: el.getAttribute("href") });
});

// Typing animations: the headline types itself in, section headings type as they appear,
// and the role next to the name cycles through a few titles.
function splitChars(el) {
  const text = el.textContent.trim();
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const chars = [];
  text.split(" ").forEach((w, i, all) => {
    const word = document.createElement("span");
    word.className = "tword";
    word.setAttribute("aria-hidden", "true");
    [...w].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "tchar";
      s.textContent = ch;
      word.append(s);
      chars.push(s);
    });
    el.append(word);
    if (i < all.length - 1) el.append(" ");
  });
  return chars;
}

function typeChars(chars, perChar) {
  let i = 0;
  const timer = setInterval(() => {
    if (i > 0) chars[i - 1].classList.remove("cur");
    if (i >= chars.length) {
      clearInterval(timer);
      const last = chars[chars.length - 1];
      last.classList.add("cur");
      setTimeout(() => last.classList.remove("cur"), 1800);
      return;
    }
    chars[i].classList.add("on", "cur");
    i++;
  }, perChar);
}

function cycleRole(el, startAfter) {
  const roles = (el.dataset.roles || "").split("|").filter(Boolean);
  if (roles.length < 2) return;
  let r = 0;
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));
  (async function loop() {
    await wait(startAfter);
    for (;;) {
      await wait(2200);
      while (el.textContent.length) { el.textContent = el.textContent.slice(0, -1); await wait(28); }
      r = (r + 1) % roles.length;
      for (const ch of roles[r]) { el.textContent += ch; await wait(55); }
    }
  })();
}

function initTyping() {
  const h1 = document.querySelector("#about h1");
  if (h1) {
    const chars = splitChars(h1);
    gsap.delayedCall(INTRO + 0.25, () => typeChars(chars, 36));
  }
  gsap.utils.toArray("main section:not(#about) h2").forEach((h2) => {
    const chars = splitChars(h2);
    ScrollTrigger.create({ trigger: h2, start: "top 90%", once: true, onEnter: () => typeChars(chars, 30) });
  });
  const role = document.querySelector(".eyebrow .role");
  if (role) cycleRole(role, (INTRO * 1000) + 4200);
  // project images wipe in, and their bullet points follow one by one
  gsap.utils.toArray(".case").forEach((c) => {
    const img = c.querySelector(".shot");
    if (img) gsap.from(img, { clipPath: "inset(0 100% 0 0 round 12px)", duration: 1, ease: "power3.inOut", scrollTrigger: { trigger: c, start: "top 80%" } });
    gsap.from(c.querySelectorAll("li"), { opacity: 0, x: -16, duration: 0.5, stagger: 0.14, delay: 0.35, ease: "power2.out", scrollTrigger: { trigger: c, start: "top 75%" } });
  });
}
