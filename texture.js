// Pixel texture: a grid of small square pixels that fills in with a ragged, scattered edge and keeps twinkling.
// Used as a graphic (any <canvas data-texture="...">) and behind the first-visit loader (logo.js).
//
//   <canvas data-texture="fill"></canvas>
//   data-texture  fill   pixels come in from the left and settle about three quarters of the way across
//                 join   two fields, one from each side, meet in the middle
//                 wave   a slow swell along the bottom
//                 sides  pixels gather at the left and right edges; the middle, top and bottom stay clear
//   data-pixels   colours of the pixels, dark to light, separated by commas (hex)
//   data-pixels-b colours of the second field (join only)
//   data-pitch    distance from one pixel to the next, in CSS px (4)
//
// The canvas is transparent between pixels, so the ground colour comes from CSS. It only draws while it is on screen;
// people who prefer reduced motion get one still picture.

(() => {
  if (window.MLTexture) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const LIME = "#3d5210,#6f9414,#a3cf28,#c2f03c,#dcfa86";
  const FRAME = 1000 / 24;    // the pixels step rather than glide, so 24 frames a second is enough
  const INTRO = 2600;         // ms for a field to come in

  const rgb = (list) => list.split(",").map((h) => { const n = parseInt(h.trim().slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const easeOut = (v) => 1 - Math.pow(1 - clamp(v), 3);
  const hash = (a, b, s) => {
    let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(s, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  // smooth noise along one line, 0..1
  const noise = (x, s) => { const i = Math.floor(x), f = smooth(x - i); return hash(i, 0, s) * (1 - f) + hash(i + 1, 0, s) * f; };

  // How densely each cell is filled (0..1). u, v: position across and down; a: how far the field has come in; t: seconds;
  // ragged: this row's own push forward or back. Returns [density, 0 or 1 for the second field].
  const FIELDS = {
    fill: (u, v, a, t, ragged, driven) => [(a * (driven ? 1.34 : 0.86) - u + ragged * 0.1) / 0.3, 0],
    join: (u, v, a, t, ragged) => {
      const seam = 0.5 + 0.05 * Math.sin(v * 5 + t * 0.5) + ragged * 0.06, reach = a * 0.62;
      const l = (reach - u + (seam - 0.5)) / 0.24, r = (reach - (1 - u) - (seam - 0.5)) / 0.24;
      return l > r ? [l, 0] : [r, 1];
    },
    wave: (u, v, a, t) => {
      const top = 1.12 - a * (0.62 + 0.13 * Math.sin(u * 4.2 + t * 0.55) + 0.07 * Math.sin(u * 9.5 - t * 0.8));
      return [(v - top) / 0.42, 0];
    },
    sides: (u, v, a, t, ragged) => {
      const ends = Math.pow(Math.abs(v * 2 - 1), 2.5) * 0.34;      // thins out towards the top and bottom: no hard cut
      return [(a * 0.3 - Math.min(u, 1 - u) + ragged * 0.05 - 0.04 * Math.sin(v * 3.1 + t * 0.4) - ends) / 0.26, 0];
    },
  };

  // opts.progress: a function returning 0..1 that drives the field (the loader); without it the field comes in by itself
  const create = (canvas, opts = {}) => {
    const d = canvas.dataset, ctx = canvas.getContext("2d");
    const field = FIELDS[opts.field || d.texture] || FIELDS.fill;
    const inks = [rgb(opts.pixels || d.pixels || LIME)];
    inks.push(d.pixelsB ? rgb(d.pixelsB) : inks[0]);
    const pitch = opts.pitch || +d.pitch || 4;
    const small = document.createElement("canvas"), sctx = small.getContext("2d");   // one pixel per cell
    const driven = !!opts.progress;
    let cols = 0, rows = 0, cell = 0, gap = 0, img = null, seeds = null, phases = null;

    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = Math.max(2, Math.round(pitch * dpr)); gap = Math.max(1, Math.round(cell * 0.24));
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      cols = small.width = Math.ceil(canvas.width / cell); rows = small.height = Math.ceil(canvas.height / cell);
      img = sctx.createImageData(cols, rows);
      seeds = new Float32Array(cols * rows); phases = new Float32Array(cols * rows);
      for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) { seeds[i] = hash(c, r, 1); phases[i] = hash(c, r, 2); }
      return true;
    };

    const draw = (a, t) => {
      if (!img && !size()) return;
      const px = img.data;
      for (let r = 0, i = 0; r < rows; r++) {
        const v = (r + 0.5) / rows;
        // rows run ahead or fall behind: a slow drift shared by neighbours, plus a little of each row's own
        const ragged = (noise(r / 9 + t * 0.35, 3) - 0.5) * 1.5 + (noise(r * 7.3 + t * 0.6, 4) - 0.5);
        for (let c = 0; c < cols; c++, i++) {
          const [raw, which] = field((c + 0.5) / cols, v, a, t, ragged, driven);
          const o = i * 4;
          // the full part still has gaps in it; the edge thins out into single pixels
          const density = smooth(raw) * 0.93;
          // each pixel changes its mind now and then, so the edge keeps scattering
          const life = t * 0.9 + phases[i] * 8, turn = Math.floor(life);
          if (a <= 0 || density <= 0 || (seeds[i] * 0.72 + hash(i, turn, 5) * 0.28) >= density) { px[o + 3] = 0; continue; }
          const glow = 0.5 + 0.5 * Math.sin(t * (0.8 + phases[i] * 1.8) + phases[i] * 40);
          const ink = inks[which], shade = ink[Math.min(ink.length - 1, Math.floor((seeds[i] * 7919 % 1 * 0.55 + glow * 0.45) * ink.length))];
          px[o] = shade[0]; px[o + 1] = shade[1]; px[o + 2] = shade[2]; px[o + 3] = 255;
        }
      }
      sctx.putImageData(img, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, cols * cell, rows * cell);
      for (let c = 1; c <= cols; c++) ctx.clearRect(c * cell - gap, 0, gap, canvas.height);   // cut the grid lines
      for (let r = 1; r <= rows; r++) ctx.clearRect(0, r * cell - gap, canvas.width, gap);
    };

    let raf = 0, last = 0, from = 0, seen = false, stopped = false;
    // carousel frames that are waiting their turn are hidden, not off screen
    const hidden = () => getComputedStyle(canvas).visibility === "hidden";
    const frame = (now) => {
      raf = 0;
      if (stopped || !seen) return;
      raf = requestAnimationFrame(frame);
      if (now - last < FRAME) return;
      last = now;
      if (!driven && hidden()) { from = 0; return; }     // comes in afresh when it is shown
      if (!from) from = now;
      draw(driven ? opts.progress() : easeOut((now - from) / INTRO), (now - from) / 1000);
    };
    const kick = () => { if (!raf && seen && !stopped) raf = requestAnimationFrame(frame); };
    const rest = () => draw(1, 4);                               // the still picture

    const ro = new ResizeObserver(() => { if (size() && still.matches) rest(); });
    ro.observe(canvas);
    const io = new IntersectionObserver((e) => {
      seen = e[e.length - 1].isIntersecting && !still.matches;
      if (seen) kick(); else from = 0;
    });
    io.observe(canvas);
    const change = () => { if (still.matches) { seen = false; rest(); } else { io.unobserve(canvas); io.observe(canvas); } };
    still.addEventListener("change", change);
    return { stop() { stopped = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); still.removeEventListener("change", change); } };
  };

  window.MLTexture = { create };
  const start = () => document.querySelectorAll("canvas[data-texture]").forEach((c) => create(c));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
