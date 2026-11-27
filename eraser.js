// Muchless eraser, used on the homepage.
//
// One eraser cursor (the eraser from the Muchless mark) follows the pointer
// across the page. Wherever its tip lands it erases whatever "field" is there:
//
//   initEraser({ host, clear: [el, ...], introEl, hint })
//     a grid of square dots filling `host`. On load an eraser sweeps `introEl`
//     clear. Dots never sit over the `clear` elements once the intro has run.
//
//   initImageEraser(elements)
//     lets the cursor erase images (or any box) square by square, showing the
//     page background through, like rubbing out pixels.
//
// Erased dots and pixels grow back after a moment.
// Nothing runs for people who prefer reduced motion. On touch screens there is
// no cursor; a sideways swipe still erases the dots.

(() => {
  const STEP = 14, SIZE = 6;          // grid pitch and dot size, px
  const REGROW_AFTER = 2600;          // ms before an erased dot or pixel comes back
  const LIME_SHARE = 0.02;
  const INK = "#4b4e4b", LIME = "#c2f03c";
  const TIP = 22;                     // half-width of the square the cursor erases
  const SWEEP = 36;                   // half-width of the intro sweep
  const PIXEL = 6;                    // size of an erased image pixel, px

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const fields = [];                  // each: { hit(clientX, clientY, rad) }

  // The cursor ---------------------------------------------------------------

  let cursor = null, mark = null, tilt = 0, last = null, pressing = false;

  const strokeTo = (x, y) => {
    const rad = pressing ? TIP * 1.6 : TIP;
    // fill the gap between pointer events so fast moves leave a clean stroke
    if (last) {
      const n = Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / (rad / 2)));
      for (let i = 1; i <= n; i++) {
        const px = last.x + (x - last.x) * i / n, py = last.y + (y - last.y) * i / n;
        for (const f of fields) f.hit(px, py, rad);
      }
    } else for (const f of fields) f.hit(x, y, rad);
    last = { x, y };
  };

  const onMove = (e) => {
    if (cursor) {
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      cursor.classList.add("on");
      cursor.classList.toggle("on-link", !!e.target.closest?.("a, button"));
      // lean the eraser into the direction of travel, like rubbing it on paper
      const lean = last ? Math.max(-14, Math.min(14, (e.clientX - last.x) * 0.6)) : 0;
      tilt += (lean - tilt) * 0.35;
      mark.style.transform = `rotate(${tilt.toFixed(2)}deg) scale(${pressing ? 0.9 : 1})`;
    }
    strokeTo(e.clientX, e.clientY);
  };

  let listening = false;
  const listen = () => {
    if (listening) return;
    listening = true;
    if (fine) {
      // The cursor: eraser body + short stroke. Its tip, where the body meets
      // the stroke, is the hotspot.
      cursor = document.createElement("span");
      cursor.className = "erase-cursor";
      cursor.setAttribute("aria-hidden", "true");
      cursor.innerHTML = '<svg viewBox="0 -182.82 200.82 182.82" width="56" height="51"><path fill="currentColor" fill-rule="evenodd" d="M0 -59.78L123.04 -182.82L200.82 -105.04L111.78 -16L200.82 -16L200.82 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z"/></svg>';
      mark = cursor.firstChild;
      document.body.append(cursor);
      document.documentElement.classList.add("erase-page");
      document.addEventListener("mouseout", (e) => {
        if (!e.relatedTarget) { cursor.classList.remove("on"); last = null; }
      });
    }
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", (e) => {
      if (!e.target.closest("a, button, input, textarea, select")) pressing = true;
      onMove(e);
    });
    addEventListener("pointerup", () => { pressing = false; });
    addEventListener("pointercancel", () => { pressing = false; last = null; });
    // a scrolled page moves under a still pointer; start the next stroke fresh
    addEventListener("scroll", () => { last = null; }, { passive: true });
  };

  // Dot field ------------------------------------------------------------------

  window.initEraser = ({ host, clear = [], introEl = null, hint = "Move to erase" }) => {
    if (!host || reduce) return;
    listen();

    host.classList.add("erase-host");
    const canvas = document.createElement("canvas");
    canvas.className = "erase-dots";
    canvas.setAttribute("aria-hidden", "true");
    const tip = document.createElement("span");
    tip.className = "erase-hint";
    tip.setAttribute("aria-hidden", "true");
    tip.textContent = fine ? hint : "Swipe sideways to erase";
    host.prepend(canvas);
    host.append(tip);
    const ctx = canvas.getContext("2d");
    // colours follow the page theme (CSS custom properties), with brand defaults
    const css = getComputedStyle(host);
    const DOT = css.getPropertyValue("--dot").trim() || INK;
    const ACCENT = css.getPropertyValue("--dot-accent").trim() || LIME;

    let dots = [], boxes = [], w = 0, h = 0, raf = 0, introDone = false;

    const measureBoxes = () => {
      const r = host.getBoundingClientRect();
      boxes = clear.filter(Boolean).map((el) => {
        const t = el.getBoundingClientRect();
        return { l: t.left - r.left - 8, r: t.right - r.left + 8, t: t.top - r.top - 8, b: t.bottom - r.top + 8 };
      });
    };
    const inBox = (x, y) => boxes.some((b) => x > b.l && x < b.r && y > b.t && y < b.b);

    const flagText = () => {
      const now = performance.now();
      for (const d of dots) {
        d.text = inBox(d.cx, d.cy);
        if (d.text && introDone) { d.target = 0; d.gone = now; }
      }
      kick();
    };

    const build = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const old = new Map(dots.map((d) => [d.key, d]));
      dots = [];
      const ox = ((w - SIZE) % STEP) / 2, oy = ((h - SIZE) % STEP) / 2;
      for (let y = oy; y < h; y += STEP) for (let x = ox; x < w; x += STEP) {
        const cx = x + SIZE / 2, cy = y + SIZE / 2;
        const key = Math.round(x) + ":" + Math.round(y);
        const prev = old.get(key);
        if (prev) { dots.push(Object.assign(prev, { x, y, cx, cy })); continue; }
        // thin the field towards the top so the header stays calm
        // (measured against one screen, so a tall host is full below the first fold)
        if (Math.random() > Math.min(1, 0.35 + (cy / Math.max(Math.min(h, innerHeight), 1)) * 0.9)) continue;
        dots.push({ key, x, y, cx, cy, text: false, s: 1, target: 1, gone: 0, lime: Math.random() < LIME_SHARE });
      }
      measureBoxes();
      flagText();
    };

    const erase = (px, py, rad) => {
      const now = performance.now();
      for (const d of dots) {
        // a square eraser, to match the square dots
        if (Math.abs(d.cx - px) < rad && Math.abs(d.cy - py) < rad) { d.target = 0; d.gone = now; }
      }
      kick();
    };

    const frame = () => {
      raf = 0;
      const now = performance.now();
      let moving = false;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const stays = d.text && introDone;
        if (d.target === 0 && !stays && now - d.gone > REGROW_AFTER) d.target = 1;
        const diff = d.target - d.s;
        if (Math.abs(diff) > 0.01) { d.s += diff * (d.target ? 0.08 : 0.35); moving = true; }
        else d.s = d.target;
        if (d.target === 0 && !stays) moving = true;   // keep ticking until it regrows
        if (d.s <= 0.02) continue;
        const k = SIZE * d.s, o = (SIZE - k) / 2;
        ctx.fillStyle = d.lime ? ACCENT : DOT;
        ctx.fillRect(d.x + o, d.y + o, k, k);
      }
      if (moving) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    // Intro: the eraser sweeps each line of introEl once, left to right.
    const intro = () => {
      const finish = () => { introDone = true; flagText(); };
      if (!introEl) return finish();
      const r = host.getBoundingClientRect(), t = introEl.getBoundingClientRect();
      const top = t.top - r.top, bottom = t.bottom - r.top;
      const left = t.left - r.left - 20, right = t.right - r.left + 20;
      const rows = Math.max(1, Math.ceil((bottom - top) / (SWEEP * 1.6)));
      const dur = 1400, start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const pos = (1 - Math.pow(1 - p, 3)) * rows;
        const row = Math.min(rows - 1, Math.floor(pos));
        for (let i = 0; i <= row; i++) {
          const y = top + SWEEP * 0.8 + i * SWEEP * 1.6;
          const x = left + (right - left) * (i < row ? 1 : pos - row);
          for (let xx = left; xx <= x; xx += SWEEP) erase(xx, y, SWEEP);
        }
        if (p < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
    };

    fields.push({
      hit(cx, cy, rad) {
        const r = host.getBoundingClientRect();
        const x = cx - r.left, y = cy - r.top;
        if (x < -rad || y < -rad || x > r.width + rad || y > r.height + rad) return;
        if (inBox(x, y)) return;        // no erasing while over the text
        erase(x, y, rad);
        host.classList.add("erase-used");
      },
    });

    const ro = new ResizeObserver(() => { measureBoxes(); flagText(); });
    clear.filter(Boolean).forEach((el) => ro.observe(el));
    new ResizeObserver(build).observe(host);
    build();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { build(); intro(); });
  };

  // Image eraser ---------------------------------------------------------------

  window.initImageEraser = (elements) => {
    if (reduce || !fine) return;
    listen();
    const ground = getComputedStyle(document.body).backgroundColor;

    for (const el of elements) {
      const canvas = document.createElement("canvas");
      canvas.className = "erase-img";
      canvas.setAttribute("aria-hidden", "true");
      // just above the image, under anything that follows it (labels)
      const img = el.querySelector("img");
      img ? img.after(canvas) : el.prepend(canvas);
      const ctx = canvas.getContext("2d");
      const cells = new Map();          // only cells that have been erased
      let w = 0, h = 0, raf = 0;

      const size = () => {
        const r = el.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = r.width; h = r.height;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        kick();
      };

      const frame = () => {
        raf = 0;
        const now = performance.now();
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = ground;
        for (const [key, c] of cells) {
          if (c.target === 1 && now - c.gone > REGROW_AFTER) c.target = 0;
          c.s += (c.target - c.s) * (c.target ? 0.4 : 0.1);
          if (c.target === 0 && c.s < 0.02) { cells.delete(key); continue; }
          // each pixel is a square that grows over the image, then shrinks away
          const k = PIXEL * c.s, o = (PIXEL - k) / 2;
          ctx.fillRect(c.x + o, c.y + o, k + 0.5, k + 0.5);
        }
        if (cells.size) kick();
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

      fields.push({
        hit(cx, cy, rad) {
          const r = el.getBoundingClientRect();
          const x = cx - r.left, y = cy - r.top;
          if (x < -rad || y < -rad || x > r.width + rad || y > r.height + rad) return;
          const now = performance.now();
          const c0 = Math.max(0, Math.floor((x - rad) / PIXEL)), c1 = Math.floor((x + rad) / PIXEL);
          const r0 = Math.max(0, Math.floor((y - rad) / PIXEL)), r1 = Math.floor((y + rad) / PIXEL);
          for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) {
            if (col * PIXEL > w || row * PIXEL > h) continue;
            const key = col + ":" + row;
            const c = cells.get(key) || { x: col * PIXEL, y: row * PIXEL, s: 0 };
            c.target = 1; c.gone = now;
            cells.set(key, c);
          }
          kick();
        },
      });

      new ResizeObserver(size).observe(el);
    }
  };
})();
