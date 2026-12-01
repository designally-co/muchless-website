// Footer pixels: a band of square pixels in shades of the brand green along the bottom of the footer. Over it,
// the cursor becomes the logo's eraser: move it across the pixels to rub them out (a few crumbs flick off), and
// each erased pixel quietly grows back a couple of seconds later. On touch, drag a finger sideways to erase.
(() => {
  const host = document.querySelector(".foot-pix");
  if (!host) return;
  const canvas = document.createElement("canvas");
  host.append(canvas);
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INK = "34, 37, 34", LIME = "194, 240, 60";   // pixels in brand lime, the eraser in ink
  // the eraser, as drawn in the logo (logo.js / Figma "initial"), in the logo's own units; its foot is at y = 0
  const BODY = new Path2D("M0 -59.78L123.04 -182.82L200.82 -105.04L95.78 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z");
  const ER_W = 200.82, ER_H = 182.82;
  const REGROW = 8000;   // ms before an erased pixel comes back
  let cells = [], cols = 0, rows = 0, cell = 0, W = 0, H = 0, dpr = 1;
  let ptr = null, crumbs = [], raf = 0;

  // a field of square pixels scattered at random in shades of the brand green (no logo shape)
  const SHADES = ["194, 240, 60", "212, 249, 131", "168, 216, 42", "227, 249, 166", "143, 191, 31"];
  const sample = () => {
    W = host.clientWidth; cols = Math.max(40, Math.round(W / 14)); cell = W / cols;
    rows = Math.max(10, Math.round(Math.min(320, Math.max(160, W * 0.18)) / cell)); H = Math.round(rows * cell);
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      // a little denser toward the bottom edge
      if (rnd() < 0.28 + 0.32 * (y / rows)) cells.push({ x, y, at: 0, c: SHADES[Math.floor(rnd() * SHADES.length)] });
    }
  };

  const eraserSize = () => Math.max(40, Math.min(110, cell * 7));
  const draw = (now) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const g = Math.max(1, cell * 0.12);
    let busy = false;
    for (const c of cells) {
      let a = 1;
      if (c.at) { const t = now - c.at; if (t < REGROW) { busy = true; continue; } a = Math.min(1, (t - REGROW) / 1200); if (a >= 1) c.at = 0; else busy = true; }
      ctx.fillStyle = `rgba(${c.c}, ${a})`;
      ctx.fillRect(c.x * cell + g / 2, c.y * cell + g / 2, cell - g, cell - g);
    }
    if (crumbs.length) {
      busy = true;
      ctx.fillStyle = `rgb(${LIME})`;
      crumbs = crumbs.filter((k) => (k.life -= 1) > 0);
      for (const k of crumbs) { k.x += k.vx; k.y += k.vy; k.vy += 0.4; ctx.fillRect(k.x, k.y, k.s, k.s); }
    }
    if (ptr) {
      busy = true;
      const h = eraserSize(), s = h / ER_H;
      ctx.save();
      ctx.translate(ptr.x - ER_W * s * 0.42, ptr.y + h * 0.12);   // the pointer sits on the eraser's rubbing edge
      ctx.scale(s, s);
      ctx.fillStyle = `rgb(${INK})`;
      ctx.fill(BODY, "evenodd");
      ctx.restore();
    }
    raf = busy ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };

  const rub = (x, y) => {
    const r = eraserSize() * 0.42, now = performance.now();
    for (const c of cells) {
      if (c.at && now - c.at < REGROW) continue;
      const cx = c.x * cell + cell / 2, cy = c.y * cell + cell / 2;
      if (Math.abs(cx - x) < r && Math.abs(cy - y) < r * 0.9) {
        c.at = now;
        if (!reduce && Math.random() < 0.25) crumbs.push({ x: cx, y: cy, vx: (Math.random() - .5) * 3, vy: -1.5 - Math.random() * 2, s: Math.max(2, cell * 0.4), life: 24 });
      }
    }
  };
  const pos = (e) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  let last = null;
  const move = (e) => {
    const p = pos(e); ptr = p;
    // rub along the path since the last event so fast strokes don't skip pixels
    if (last) { const n = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / (cell * 0.8)) || 1; for (let i = 1; i <= n; i++) rub(last.x + (p.x - last.x) * i / n, last.y + (p.y - last.y) * i / n); }
    else rub(p.x, p.y);
    last = p; wake();
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", move);
  canvas.addEventListener("pointerleave", () => { ptr = null; last = null; wake(); });
  canvas.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { ptr = null; last = null; wake(); } });

  sample(); draw(performance.now());
  let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { sample(); wake(); }, 150); });
})();
