// Hero card interaction: a field of small square pixels (the brand's square
// dots) that light up lime around the pointer and fade back, plus a soft lime
// glow that follows the pointer across the gradient.
//
// When nobody is moving the pointer, a slow "ghost" drifts through the lower
// half so the card still feels alive. Touch works by dragging. It pauses when
// the hero is off screen; people who prefer reduced motion get the still card.

(() => {
  const hero = document.querySelector(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "hero-fx";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const STEP = 22;            // grid pitch, px
  const BASE = 2.5;           // resting pixel size
  const GROW = 6;             // extra size at full energy
  const RADIUS = 130;         // how far the pointer reaches
  const LIME = [194, 240, 60];
  const INK = [34, 37, 34];   // used where the gradient turns light, so lit pixels still show

  let w = 0, h = 0, cols = 0, rows = 0, ox = 0, oy = 0, energy = new Float32Array(0);
  const size = () => {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.floor(w / STEP); rows = Math.floor(h / STEP);
    ox = (w - (cols - 1) * STEP) / 2; oy = (h - (rows - 1) * STEP) / 2;
    energy = new Float32Array(cols * rows);
  };
  new ResizeObserver(size).observe(hero);
  size();

  // pointer, with the glow easing after it
  let px = -1e4, py = -1e4, lastMove = -1e4, inside = false;
  let gx = w * 0.5, gy = h * 1.1;
  const toLocal = (e) => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  hero.addEventListener("pointermove", (e) => { [px, py] = toLocal(e); lastMove = performance.now(); inside = true; });
  hero.addEventListener("pointerdown", (e) => { [px, py] = toLocal(e); lastMove = performance.now(); inside = true; });
  hero.addEventListener("pointerleave", () => { inside = false; });

  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) kick(); }).observe(hero);

  const charge = (x, y, strength) => {
    const c0 = Math.max(0, Math.floor((x - RADIUS - ox) / STEP)), c1 = Math.min(cols - 1, Math.ceil((x + RADIUS - ox) / STEP));
    const r0 = Math.max(0, Math.floor((y - RADIUS - oy) / STEP)), r1 = Math.min(rows - 1, Math.ceil((y + RADIUS - oy) / STEP));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const d = Math.hypot(ox + c * STEP - x, oy + r * STEP - y);
      if (d < RADIUS) {
        const i = r * cols + c;
        energy[i] = Math.min(1, energy[i] + strength * (1 - d / RADIUS) ** 2);
      }
    }
  };

  let raf = 0;
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const frame = (now) => {
    raf = 0;
    if (!onScreen || document.hidden) return;

    // the target: the real pointer if it moved recently, otherwise the ghost
    const idle = !inside || now - lastMove > 2500;
    let tx, ty, strength;
    if (idle) {
      const t = now / 1000;
      tx = w * (0.5 + 0.42 * Math.sin(t * 0.31));
      ty = h * (0.2 + 0.1 * Math.sin(t * 0.53 + 1.3));    // drifts through the dark top of the card
      strength = 0.06;
    } else { tx = px; ty = py; strength = 0.22; }
    gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
    hero.style.setProperty("--gx", gx.toFixed(1) + "px");
    hero.style.setProperty("--gy", gy.toFixed(1) + "px");
    charge(gx, gy, strength);

    ctx.clearRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      // colour by height: lime on the dark top, blending to ink on the light lime foot
      const k = 0;   // the card is Ink throughout now, so pixels are always lime
      const col = LIME.map((v, j) => Math.round(v + (INK[j] - v) * k)).join(",");
      const rest = k < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(34,37,34,0.08)";
      for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const e = energy[i];
      energy[i] = e * 0.955;                         // fade back
      const s = BASE + GROW * e;
      const x = ox + c * STEP - s / 2, y = oy + r * STEP - s / 2;
      // resting pixels: faint white; charged pixels: lime
      ctx.fillStyle = e > 0.02 ? `rgba(${col},${(0.12 + 0.78 * e).toFixed(3)})` : rest;
      ctx.fillRect(x, y, s, s);
      }
    }
    kick();
  };
  kick();
})();
