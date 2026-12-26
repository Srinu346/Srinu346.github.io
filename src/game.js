export function startGame() {
  // Paper plane flight: an optional open-air game, opened from the button at the bottom-left.
  // Fly through rings before the clock runs out. Each ring adds time. Best score is kept in this browser.
  (function () {
    const openBtn = document.getElementById("dock-btn");
    if (!openBtn) return;
    const THREE_URL = "three.min.js";
    const BEST_KEY = "paper-plane-best";
    const START_TIME = 30;

    const make = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    };
    const readBest = () => {
      try {
        return (
          JSON.parse(localStorage.getItem(BEST_KEY)) || { score: 0, rings: 0 }
        );
      } catch (e) {
        return { score: 0, rings: 0 };
      }
    };
    const saveBest = (b) => {
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(b));
      } catch (e) {
        /* storage unavailable */
      }
    };

    /* ---------- overlay and HUD ---------- */
    const sim = make("div", "sim");
    sim.hidden = true;
    sim.setAttribute("role", "dialog");
    sim.setAttribute("aria-label", "Paper plane flight game");
    const stage = make("div", "sim-stage");

    const hud = make("div", "sim-hud");
    const scoreEl = make("div", "sim-score", "0");
    const subEl = make("div", "sim-sub", "Rings 0");
    hud.append(scoreEl, subEl);
    const timerEl = make("div", "sim-timer", START_TIME.toFixed(1));
    const statsEl = make("div", "sim-stats", "");
    const close = make("button", "sim-close", "Close");
    close.type = "button";
    const marker = make("div", "sim-marker");
    const pop = make("div", "sim-pop");
    const status = make("div", "sim-status", "Loading the sky...");

    const card = make("div", "sim-card");
    const cardTitle = make("h2", "", "Paper plane flight");
    const cardText = make(
      "p",
      "sim-card-text",
      "Fly through the amber rings before the clock runs out. Every ring adds time. Hit them in a row for a combo, and keep clear of the hills and the sea.",
    );
    const cardResult = make("div", "sim-result");
    const cardBest = make("p", "sim-best");
    const startBtn = make("button", "sim-start", "Take off");
    startBtn.type = "button";
    const cardKeys = make(
      "p",
      "sim-keys",
      "Steer with the arrow keys or WASD, or drag on the screen. Enter or space to start. Esc to leave.",
    );
    card.append(cardTitle, cardText, cardResult, cardBest, startBtn, cardKeys);

    sim.append(stage, hud, timerEl, statsEl, close, marker, pop, card, status);
    document.body.append(sim);

    let started = false,
      running = false,
      api = null;

    function showCard(result) {
      const best = readBest();
      cardResult.textContent = "";
      if (result) {
        cardTitle.textContent = result.title;
        cardText.textContent = result.reason;
        const grid = make("div", "sim-result-grid");
        [
          ["Score", result.score],
          ["Rings", result.rings],
          ["Best combo", "x" + result.combo],
        ].forEach(([k, v]) => {
          const cell = make("div");
          cell.append(make("strong", "", String(v)), make("span", "", k));
          grid.append(cell);
        });
        cardResult.append(grid);
        if (result.isBest)
          cardResult.append(make("p", "sim-new", "New high score"));
        startBtn.textContent = "Fly again";
      } else {
        cardTitle.textContent = "Paper plane flight";
        startBtn.textContent = "Take off";
      }
      cardBest.textContent = best.score
        ? "High score " + best.score + " (" + best.rings + " rings)"
        : "No high score yet";
      card.hidden = false;
      hud.hidden = true;
      timerEl.hidden = true;
      marker.hidden = true;
      startBtn.focus({ preventScroll: true });
    }
    function hideCard() {
      card.hidden = true;
      hud.hidden = false;
      timerEl.hidden = false;
      marker.hidden = false;
    }

    async function boot() {
      started = true;
      let THREE;
      try {
        if (!window.THREE)
          await new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = THREE_URL;
            s.onload = resolve;
            s.onerror = reject;
            document.head.append(s);
          });
        THREE = window.THREE;
      } catch (e) {
        status.textContent =
          "The game could not load. Check your connection and try again.";
        started = false;
        return;
      }
      status.hidden = true;
      api = build(THREE);
      if (running) api.resume();
    }

    /* ---------- the world ---------- */
    function build(THREE) {
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      let pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(pixelRatio);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      stage.append(renderer.domElement);

      const HORIZON = new THREE.Color(0xdcebf3);
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(HORIZON, 220, 680);
      const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 2000);

      scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x8a8f6a, 1.0));
      const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.6);
      const SUN_DIR = new THREE.Vector3(0.45, 0.55, 0.7).normalize();
      sunLight.position.copy(SUN_DIR).multiplyScalar(100);
      scene.add(sunLight);

      // sky dome with a soft gradient, and a sun disc
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(1500, 32, 16),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          fog: false,
          uniforms: {
            top: { value: new THREE.Color(0x5b9bd5) },
            bottom: { value: HORIZON },
          },
          vertexShader:
            "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
          fragmentShader:
            "uniform vec3 top; uniform vec3 bottom; varying vec3 vW; void main(){ float h = normalize(vW - cameraPosition).y; gl_FragColor = vec4(mix(bottom, top, pow(clamp(h,0.0,1.0),0.55)), 1.0); }",
        }),
      );
      scene.add(sky);
      const sunDisc = new THREE.Mesh(
        new THREE.CircleGeometry(38, 32),
        new THREE.MeshBasicMaterial({ color: 0xfff7dc, fog: false }),
      );
      scene.add(sunDisc);

      // terrain: endless rolling hills built from noise
      const hash = (x, z) => {
        const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
        return s - Math.floor(s);
      };
      function noise(x, z) {
        const xi = Math.floor(x),
          zi = Math.floor(z),
          xf = x - xi,
          zf = z - zi;
        const u = xf * xf * (3 - 2 * xf),
          v = zf * zf * (3 - 2 * zf);
        const a = hash(xi, zi),
          b = hash(xi + 1, zi),
          c = hash(xi, zi + 1),
          d = hash(xi + 1, zi + 1);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
      }
      function heightAt(x, z) {
        let amp = 1,
          freq = 0.0035,
          sum = 0,
          norm = 0;
        for (let o = 0; o < 5; o++) {
          sum += noise(x * freq, z * freq) * amp;
          norm += amp;
          amp *= 0.5;
          freq *= 2.1;
        }
        const n = sum / norm;
        return (n - 0.42) * 150;
      }
      const groundAt = (x, z) => Math.max(heightAt(x, z), 0);

      const SIZE = 1400,
        SEG = 140,
        STEP = SIZE / SEG;
      const tGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
      tGeo.rotateX(-Math.PI / 2);
      const tPos = tGeo.attributes.position;
      const baseX = new Float32Array(tPos.count),
        baseZ = new Float32Array(tPos.count);
      for (let i = 0; i < tPos.count; i++) {
        baseX[i] = tPos.getX(i);
        baseZ[i] = tPos.getZ(i);
      }
      const tCol = new Float32Array(tPos.count * 3);
      tGeo.setAttribute("color", new THREE.BufferAttribute(tCol, 3));
      const terrain = new THREE.Mesh(
        tGeo,
        new THREE.MeshLambertMaterial({
          vertexColors: true,
          flatShading: true,
        }),
      );
      scene.add(terrain);
      const palette = [
        [1.5, [0.91, 0.85, 0.66]], // sand
        [16, [0.55, 0.74, 0.4]], // meadow
        [34, [0.4, 0.62, 0.33]], // forest green
        [52, [0.58, 0.55, 0.49]], // rock
        [999, [0.96, 0.96, 0.94]], // snow
      ];
      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(SIZE * 1.6, SIZE * 1.6),
        new THREE.MeshLambertMaterial({
          color: 0x6fb2d2,
          transparent: true,
          opacity: 0.92,
        }),
      );
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.2;
      scene.add(water);

      // trees: one instanced mesh, placed on a fixed world lattice so they never jump
      const treeGeo = new THREE.ConeGeometry(2.6, 9, 6);
      treeGeo.translate(0, 4.5, 0);
      const MAX_TREES = 2600;
      const trees = new THREE.InstancedMesh(
        treeGeo,
        new THREE.MeshLambertMaterial({ color: 0x3f7a3a, flatShading: true }),
        MAX_TREES,
      );
      scene.add(trees);
      const m4 = new THREE.Matrix4(),
        q = new THREE.Quaternion(),
        sc = new THREE.Vector3(),
        tp = new THREE.Vector3(),
        up = new THREE.Vector3(0, 1, 0);
      const TREE_CELL = 26;

      let cx = NaN,
        cz = NaN;
      function regen(px, pz) {
        cx = Math.round(px / STEP) * STEP;
        cz = Math.round(pz / STEP) * STEP;
        for (let i = 0; i < tPos.count; i++) {
          const wx = baseX[i] + cx,
            wz = baseZ[i] + cz;
          const h = heightAt(wx, wz);
          tPos.setY(i, h);
          let col = palette[palette.length - 1][1];
          for (const [lim, c] of palette) {
            if (h < lim) {
              col = c;
              break;
            }
          }
          const jitter = 0.93 + hash(wx * 0.37, wz * 0.71) * 0.1;
          tCol[i * 3] = col[0] * jitter;
          tCol[i * 3 + 1] = col[1] * jitter;
          tCol[i * 3 + 2] = col[2] * jitter;
        }
        tPos.needsUpdate = true;
        tGeo.attributes.color.needsUpdate = true;
        tGeo.computeVertexNormals();
        tGeo.computeBoundingSphere();
        terrain.position.set(cx, 0, cz);
        water.position.x = cx;
        water.position.z = cz;
        // trees
        let n = 0;
        const half = SIZE / 2 - 20;
        const g0x = Math.floor((cx - half) / TREE_CELL),
          g1x = Math.floor((cx + half) / TREE_CELL);
        const g0z = Math.floor((cz - half) / TREE_CELL),
          g1z = Math.floor((cz + half) / TREE_CELL);
        for (let gx = g0x; gx <= g1x && n < MAX_TREES; gx++) {
          for (let gz = g0z; gz <= g1z && n < MAX_TREES; gz++) {
            const r = hash(gx * 1.31, gz * 7.17);
            if (r > 0.55) continue;
            const x = (gx + hash(gx * 3.1, gz * 1.7)) * TREE_CELL,
              z = (gz + hash(gx * 5.3, gz * 2.9)) * TREE_CELL;
            const h = heightAt(x, z);
            if (h < 3 || h > 36) continue;
            const s = 0.7 + r * 1.1;
            q.setFromAxisAngle(up, r * 6.28);
            m4.compose(
              tp.set(x, h - 0.5, z),
              q,
              sc.set(s, s * (0.9 + hash(gx, gz) * 0.5), s),
            );
            trees.setMatrixAt(n++, m4);
          }
        }
        trees.count = n;
        trees.instanceMatrix.needsUpdate = true;
      }

      // clouds that wrap around the plane
      // clouds: every puff is one instance of a single mesh, so all clouds draw in one call
      const cloudMat = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        flatShading: true,
        emissive: 0x9aa7b4,
        emissiveIntensity: 0.35,
      });
      const cloudBases = [],
        puffs = [];
      for (let i = 0; i < 38; i++) {
        cloudBases.push({
          x: (Math.random() - 0.5) * 1100,
          z: (Math.random() - 0.5) * 1100,
          y: 105 + Math.random() * 60,
        });
        const n = 4 + Math.floor(Math.random() * 4);
        for (let k = 0; k < n; k++) {
          const r = 6 + Math.random() * 8;
          puffs.push({
            c: i,
            ox: (k - n / 2) * 8 + Math.random() * 4,
            oy: Math.random() * 4,
            oz: (Math.random() - 0.5) * 10,
            r,
          });
        }
      }
      const cloudMesh = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1, 1),
        cloudMat,
        puffs.length,
      );
      cloudMesh.frustumCulled = false;
      scene.add(cloudMesh);
      const cq = new THREE.Quaternion(),
        cs = new THREE.Vector3(),
        cp = new THREE.Vector3(),
        cm = new THREE.Matrix4();
      const cloudAt = cloudBases.map(() => ({ x: 0, z: 0 }));
      function wrapClouds(px, pz) {
        const period = 1100,
          half = period / 2;
        cloudBases.forEach((c, i) => {
          cloudAt[i].x =
            px + ((((c.x - px + half) % period) + period) % period) - half;
          cloudAt[i].z =
            pz + ((((c.z - pz + half) % period) + period) % period) - half;
        });
        puffs.forEach((p, i) => {
          const c = cloudAt[p.c];
          cm.compose(
            cp.set(c.x + p.ox, cloudBases[p.c].y + p.oy, c.z + p.oz),
            cq,
            cs.set(p.r, p.r * 0.65, p.r),
          );
          cloudMesh.setMatrixAt(i, cm);
        });
        cloudMesh.instanceMatrix.needsUpdate = true;
      }

      // the paper plane, nose along +Z
      const plane = new THREE.Group();
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(
          new Float32Array([
            0, 0, 1.7, -1.15, 0.18, -1.1, 0, -0.05, -0.9, 0, 0, 1.7, 0, -0.05,
            -0.9, 1.15, 0.18, -1.1, 0, 0, 1.7, 0, -0.05, -0.9, 0, -0.42, -0.95,
          ]),
          3,
        ),
      );
      pGeo.computeVertexNormals();
      plane.add(
        new THREE.Mesh(
          pGeo,
          new THREE.MeshLambertMaterial({
            color: 0xffffff,
            emissive: 0x666666,
            side: THREE.DoubleSide,
          }),
        ),
      );
      plane.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(pGeo),
          new THREE.LineBasicMaterial({ color: 0x1c2b4a }),
        ),
      );
      plane.scale.setScalar(1.5);
      scene.add(plane);

      // vapour trail behind the plane
      const TRAIL = 14;
      const trailPos = new Float32Array(TRAIL * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
      const trail = new THREE.Line(
        trailGeo,
        new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.55,
        }),
      );
      trail.frustumCulled = false;
      scene.add(trail);

      // rings
      const R = 6.5;
      const ringGeo = new THREE.TorusGeometry(R, 0.45, 12, 48);
      const rings = [],
        effects = [];
      let seed;
      function addRing() {
        seed.yaw += (Math.random() - 0.5) * 1.2;
        const step = 75 + Math.random() * 35;
        seed.pos.x += Math.sin(seed.yaw) * step;
        seed.pos.z += Math.cos(seed.yaw) * step;
        const g = groundAt(seed.pos.x, seed.pos.z);
        seed.pos.y = Math.min(
          140,
          Math.max(g + 14, seed.pos.y + (Math.random() - 0.5) * 30, 20),
        );
        const mesh = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.45,
          }),
        );
        mesh.position.copy(seed.pos);
        mesh.rotation.y = seed.yaw;
        mesh.userData.normal = new THREE.Vector3(
          Math.sin(seed.yaw),
          0,
          Math.cos(seed.yaw),
        );
        scene.add(mesh);
        rings.push(mesh);
      }
      function burst(ring, color) {
        const m = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.9,
          }),
        );
        m.position.copy(ring.position);
        m.rotation.copy(ring.rotation);
        scene.add(m);
        effects.push({ m, t: 0 });
      }

      /* ---------- game state ---------- */
      let pos = new THREE.Vector3(),
        prev = new THREE.Vector3();
      let yaw,
        pitch,
        roll,
        speed,
        target,
        state = "menu";
      let score, passed, combo, bestCombo, timeLeft;
      const best = readBest();

      function resetFlight() {
        rings.forEach((r) => scene.remove(r));
        rings.length = 0;
        effects.forEach((e) => scene.remove(e.m));
        effects.length = 0;
        pos.set(0, groundAt(0, 0) + 45, 0);
        yaw = 0;
        pitch = 0;
        roll = 0;
        speed = 20;
        seed = { pos: pos.clone(), yaw: 0 };
        seed.pos.z += 10;
        for (let i = 0; i < 6; i++) addRing();
        target = 0;
        for (let i = 0; i < TRAIL; i++) {
          trailPos[i * 3] = pos.x;
          trailPos[i * 3 + 1] = pos.y;
          trailPos[i * 3 + 2] = pos.z;
        }
        regen(pos.x, pos.z);
        colorRings();
      }
      function colorRings() {
        rings.forEach((r, i) => {
          const cur = i === target;
          r.material.color.set(cur ? 0xffb703 : 0xffffff);
          r.material.opacity = cur ? 1 : 0.45;
          r.scale.setScalar(1);
        });
      }
      function startGame() {
        resetFlight();
        score = 0;
        passed = 0;
        combo = 1;
        bestCombo = 1;
        timeLeft = START_TIME;
        state = "play";
        hideCard();
        updateHud();
      }
      function endGame(kind) {
        if (state !== "play") return;
        state = "over";
        const isBest = score > best.score;
        if (isBest) {
          best.score = score;
          best.rings = passed;
          saveBest(best);
        }
        const titles = {
          time: [
            "Time's up",
            "The clock ran out. Each ring adds time, so keep the chain going.",
          ],
          crash: [
            "Crashed",
            "You flew into a hill. Pull up earlier over high ground.",
          ],
          sea: [
            "Splashdown",
            "You landed in the sea. Paper planes do not swim.",
          ],
        };
        showCard({
          title: titles[kind][0],
          reason: titles[kind][1],
          score,
          rings: passed,
          combo: bestCombo,
          isBest,
        });
      }
      function updateHud() {
        scoreEl.textContent = String(score);
        subEl.textContent =
          "Rings " + passed + (combo > 1 ? "  ·  combo x" + combo : "");
        timerEl.textContent = Math.max(0, timeLeft).toFixed(1);
        timerEl.classList.toggle("low", timeLeft < 6);
      }
      function popText(text, good) {
        pop.textContent = text;
        pop.classList.remove("show", "bad");
        void pop.offsetWidth;
        pop.classList.add("show");
        if (!good) pop.classList.add("bad");
      }

      /* ---------- input ---------- */
      const keys = {};
      const drag = { on: false, x0: 0, y0: 0, dx: 0, dy: 0 };
      const keyMap = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
        W: "up",
        S: "down",
        A: "left",
        D: "right",
      };
      addEventListener("keydown", (e) => {
        if (!running) return;
        if (e.key === "Escape") {
          closeSim();
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && state !== "play") {
          e.preventDefault();
          startGame();
          return;
        }
        if (keyMap[e.key]) {
          keys[keyMap[e.key]] = true;
          e.preventDefault();
        }
      });
      addEventListener("keyup", (e) => {
        if (keyMap[e.key]) keys[keyMap[e.key]] = false;
      });
      stage.addEventListener("pointerdown", (e) => {
        drag.on = true;
        drag.x0 = e.clientX;
        drag.y0 = e.clientY;
        drag.dx = drag.dy = 0;
        try {
          stage.setPointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
      });
      stage.addEventListener("pointermove", (e) => {
        if (drag.on) {
          drag.dx = (e.clientX - drag.x0) / 100;
          drag.dy = (e.clientY - drag.y0) / 100;
        }
      });
      const endDrag = () => {
        drag.on = false;
        drag.dx = drag.dy = 0;
      };
      stage.addEventListener("pointerup", endDrag);
      stage.addEventListener("pointercancel", endDrag);
      startBtn.addEventListener("click", startGame);

      function resize() {
        const w = stage.clientWidth || innerWidth,
          h = stage.clientHeight || innerHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      addEventListener("resize", () => {
        if (running) resize();
      });

      /* ---------- frame loop ---------- */
      const fwd = new THREE.Vector3(),
        tmp = new THREE.Vector3(),
        camGoal = new THREE.Vector3(),
        look = new THREE.Vector3(),
        tail = new THREE.Vector3();
      const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
      let raf = 0,
        last = 0,
        clock = 0,
        slowSum = 0,
        slowN = 0;

      function frame(now) {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        last = now;
        clock += dt;
        const playing = state === "play";

        // steering: the player in a game, a gentle autopilot behind the menu
        let rollIn, pitchIn;
        if (playing) {
          rollIn = clamp(
            (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + drag.dx,
            -1,
            1,
          );
          pitchIn = clamp(
            (keys.up ? 1 : 0) - (keys.down ? 1 : 0) - drag.dy,
            -1,
            1,
          );
        } else {
          const clearance =
            pos.y - groundAt(pos.x + fwd.x * 60, pos.z + fwd.z * 60);
          rollIn = Math.sin(clock * 0.25) * 0.35;
          pitchIn = clamp((40 - clearance) / 30, -0.6, 0.9);
        }
        roll += (rollIn * 0.95 - roll) * Math.min(1, dt * 4);
        yaw -= Math.sin(roll) * 1.5 * dt;
        pitch += pitchIn * 1.15 * dt + (-0.06 - pitch) * 0.35 * dt;
        pitch = clamp(pitch, -1.15, 1.0);
        const targetSpeed = clamp(21 - pitch * 17, 10, 40);
        speed += (targetSpeed - speed) * Math.min(1, dt * 1.2);

        plane.rotation.set(-pitch, yaw, roll, "YXZ");
        fwd.set(0, 0, 1).applyEuler(plane.rotation);
        prev.copy(pos);
        pos.addScaledVector(fwd, speed * dt);
        if (pos.y > 170) pos.y = 170;
        plane.position.copy(pos);

        // terrain follows the plane
        if (Math.abs(pos.x - cx) > 200 || Math.abs(pos.z - cz) > 200)
          regen(pos.x, pos.z);

        // ground and sea
        const h = heightAt(pos.x, pos.z);
        if (pos.y < Math.max(h, 0) + 1) {
          if (playing) endGame(h < 0 ? "sea" : "crash");
          pos.y = Math.max(h, 0) + 1;
          if (pitch < 0) pitch = 0.2;
        }

        // rings
        if (playing) {
          timeLeft -= dt;
          const ring = rings[target];
          if (ring) {
            const n = ring.userData.normal;
            const a = tmp.copy(prev).sub(ring.position).dot(n);
            const b = tmp.copy(pos).sub(ring.position).dot(n);
            if (a < 0 && b >= 0) {
              const off = tmp
                .copy(prev)
                .lerp(pos, a / (a - b))
                .sub(ring.position)
                .length();
              if (off < R) {
                const precision = Math.round((1 - off / R) * 50);
                const gained = 100 * combo + precision;
                const bonus = Math.max(2.5, 5.5 - passed * 0.08);
                score += gained;
                passed++;
                timeLeft += bonus;
                bestCombo = Math.max(bestCombo, combo);
                popText(
                  "+" +
                    gained +
                    "   +" +
                    bonus.toFixed(1) +
                    "s" +
                    (combo > 1 ? "   x" + combo : ""),
                  true,
                );
                combo = Math.min(combo + 1, 5);
                burst(ring, 0xffb703);
                advance();
              } else if (off < 70) {
                combo = 1;
                popText("Missed", false);
                burst(ring, 0xe5484d);
                advance();
              }
            }
          }
          if (timeLeft <= 0) {
            timeLeft = 0;
            endGame("time");
          }
          updateHud();
        }
        function advance() {
          target++;
          addRing();
          if (target > 2) {
            scene.remove(rings.shift());
            target--;
          }
          colorRings();
        }

        rings.forEach((r) => {
          r.visible = playing;
        });
        trail.visible = playing;
        // current ring pulses
        const cur = rings[target];
        if (cur) cur.scale.setScalar(1 + Math.sin(clock * 5) * 0.05);
        for (let i = effects.length - 1; i >= 0; i--) {
          const e = effects[i];
          e.t += dt;
          e.m.scale.setScalar(1 + e.t * 2.4);
          e.m.material.opacity = Math.max(0, 0.9 - e.t * 1.8);
          if (e.t > 0.5) {
            scene.remove(e.m);
            effects.splice(i, 1);
          }
        }

        // trail
        trailPos.copyWithin(3, 0, (TRAIL - 1) * 3);
        tail
          .set(0, 0, -1.4)
          .applyEuler(plane.rotation)
          .multiplyScalar(1.5)
          .add(pos);
        trailPos[0] = tail.x;
        trailPos[1] = tail.y;
        trailPos[2] = tail.z;
        trailGeo.attributes.position.needsUpdate = true;

        // camera
        camGoal
          .copy(pos)
          .addScaledVector(fwd, -11)
          .add(tmp.set(0, 3.6 - pitch * 2.2, 0));
        camera.position.lerp(camGoal, Math.min(1, dt * 5));
        look.copy(pos).addScaledVector(fwd, 10);
        camera.lookAt(look);
        camera.fov = 60 + (speed - 21) * 0.55;
        camera.updateProjectionMatrix();
        sky.position.copy(camera.position);
        sunDisc.position.copy(camera.position).addScaledVector(SUN_DIR, 1200);
        sunDisc.lookAt(camera.position);
        wrapClouds(pos.x, pos.z);

        // marker to the next ring
        if (cur && playing) {
          const p = tmp.copy(cur.position).project(camera);
          let x = p.x,
            y = p.y;
          const behind = p.z > 1;
          if (behind) {
            x = -x;
            y = -y;
          }
          const m = Math.max(Math.abs(x), Math.abs(y), 1);
          x = clamp(x / m, -0.9, 0.9);
          y = clamp(y / m, -0.82, 0.82);
          marker.style.left = 50 + x * 50 + "%";
          marker.style.top = 50 - y * 50 + "%";
          marker.textContent = Math.round(cur.position.distanceTo(pos)) + " m";
          marker.classList.toggle(
            "off",
            behind || Math.abs(p.x) > 1 || Math.abs(p.y) > 1,
          );
        }
        statsEl.textContent =
          Math.round(speed * 3.6) +
          " km/h  ·  alt " +
          Math.round(pos.y - Math.max(h, 0)) +
          " m";

        renderer.render(scene, camera);

        // if frames are slow, render fewer pixels
        slowSum += dt;
        slowN++;
        if (slowN === 45) {
          if (slowSum / slowN > 0.026 && pixelRatio > 0.6) {
            pixelRatio = Math.max(0.6, pixelRatio - 0.2);
            renderer.setPixelRatio(pixelRatio);
            resize();
          }
          slowSum = 0;
          slowN = 0;
        }
      }

      resetFlight();
      resize();
      return {
        resume() {
          resize();
          state = "menu";
          resetFlight();
          showCard(null);
          last = performance.now();
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(frame);
        },
        stop() {
          cancelAnimationFrame(raf);
          Object.keys(keys).forEach((k) => {
            keys[k] = false;
          });
          state = "menu";
        },
      };
    }

    /* ---------- open and close ---------- */
    function openSim() {
      sim.hidden = false;
      document.body.classList.add("sim-open");
      running = true;
      openBtn.setAttribute("aria-expanded", "true");
      showCard(null);
      if (!started) boot();
      else if (api) api.resume();
    }
    function closeSim() {
      sim.hidden = true;
      document.body.classList.remove("sim-open");
      running = false;
      openBtn.setAttribute("aria-expanded", "false");
      if (api) api.stop();
      openBtn.focus({ preventScroll: true });
    }
    openBtn.addEventListener("click", openSim);
    close.addEventListener("click", closeSim);
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && running && !api) closeSim();
    });
  })();
}
