// Services pages: the index previews each area's screen beside the list, and section headings light up with the
// site's lime sweep as they scroll into view (as on the homepage).
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Index preview: one motion scene per area fills the frame. Clicking a tab plays that area's scene (cross-fading from
  // the last) and points the Explore button at its page. With no pointer on the frame it steps through the areas,
  // a lime line filling under the current tab as it waits.
  var box = document.querySelector(".svx-explore");
  if (box) {
    var rows = [].slice.call(box.querySelectorAll(".svx-row"));
    var vids = [].slice.call(box.querySelectorAll(".svx-vids .mo"));
    var cur = -1, timer = 0, hover = false, seen = false, STEP = 7000;
    var show = function (k) {
      if (k === cur) return;
      cur = k;
      rows.forEach(function (r) { r.classList.toggle("on", +r.dataset.k === k); });
      vids.forEach(function (v) {
        var on = +v.dataset.k === k;
        v.classList.toggle("on", on);
        var clip = v.querySelector("video");
        if (on) {
          v.classList.remove("play"); void v.offsetWidth; v.classList.add("play");   // restart the scene's sequence
          if (clip) { if (clip.preload === "none") clip.preload = "auto"; clip.currentTime = 0; if (!still) { var pr = clip.play(); if (pr && pr.catch) pr.catch(function () {}); } }
        } else { v.classList.remove("play"); if (clip) clip.pause(); }
      });
      var r = rows.filter(function (x) { return +x.dataset.k === k; })[0];
      var a = box.querySelector(".svx-go-btn"); a.href = r.dataset.page; a.textContent = "Explore " + r.dataset.name; a.setAttribute("aria-label", "Explore " + r.dataset.name);
      // on small screens the tab row scrolls sideways: keep the current tab in view
      var row = r.closest(".svx-panel-grid");
      if (row && row.scrollWidth > row.clientWidth + 2) row.scrollTo({ left: r.parentNode.offsetLeft - (row.clientWidth - r.parentNode.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
    };
    var order = rows.map(function (r) { return +r.dataset.k; });
    var auto = function () {
      clearTimeout(timer);
      if (still || hover || !seen) return;
      box.classList.remove("run"); void box.offsetWidth; box.classList.add("run");
      timer = setTimeout(function () { show(order[(order.indexOf(cur) + 1) % order.length]); auto(); }, STEP);
    };
    show(order[0]);
    rows.forEach(function (r) {
      r.addEventListener("click", function (e) { e.preventDefault(); show(+r.dataset.k); auto(); });   // only a click picks the area
    });
    // hovering the frame or the tabs doesn't hold the timer; only leaving the screen does
    // over the clip the cursor becomes the Explore button: it follows the pointer, and a click anywhere on the clip
    // opens the current area's page
    var stageEl = box.querySelector(".svx-preview"), goBtn = box.querySelector(".svx-go-btn");
    if (stageEl && goBtn && matchMedia("(hover: hover) and (min-width: 1024px)").matches) {
      var follow = function (e) {
        var b = box.getBoundingClientRect();
        goBtn.style.left = (e.clientX - b.left) + "px"; goBtn.style.top = (e.clientY - b.top) + "px";
      };
      stageEl.addEventListener("pointerenter", function (e) { follow(e); box.classList.add("cursor"); });
      stageEl.addEventListener("pointermove", follow);
      stageEl.addEventListener("pointerleave", function () { box.classList.remove("cursor"); });
      stageEl.addEventListener("click", function () { location.href = goBtn.href; });
    }
    new IntersectionObserver(function (e) {
      seen = e[0].isIntersecting;
      var v = vids[cur];
      box.classList.toggle("live", seen);   // ambient loops only run while the frame is on screen
      if (seen) { box.classList.add("in"); auto(); }
      else { clearTimeout(timer); box.classList.remove("run"); }
    }, { threshold: 0.3 }).observe(box);
  }

  // service pages: the frame's clip plays only while it is on screen (and never with reduced motion)
  [].forEach.call(document.querySelectorAll(".svx-frame video"), function (v) {
    if (still) return;
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, { threshold: 0.2 }).observe(v);
  });

  // "What it covers" on service pages: the parts' names across the top (click one), and previous/next arrows beside
  // the content to move through them
  [].forEach.call(document.querySelectorAll(".svx-inc"), function (sec) {
    var tabs = [].slice.call(sec.querySelectorAll(".svx-inc-tab")), panes = [].slice.call(sec.querySelectorAll(".svx-inc-pane")), cur = 0, n = panes.length;
    // the content moves with the buttons: going down, the next part rises in from below as the current one leaves
    // upward; going up, the reverse
    var show = function (k, dir) {
      var next = (k + n) % n; if (next === cur) return;
      dir = dir || (next > cur ? 1 : -1);
      var old = panes[cur], neu = panes[next];
      cur = next;
      tabs.forEach(function (b, i) { b.classList.toggle("on", i === cur); b.setAttribute("aria-selected", i === cur ? "true" : "false"); });
      sec.style.setProperty("--cur", cur);
      if (still) { panes.forEach(function (p, i) { p.classList.toggle("on", i === cur); }); return; }
      sec.style.setProperty("--dir", dir);
      old.classList.add("out"); neu.classList.add("on", "in");
      setTimeout(function () { old.classList.remove("on", "out"); neu.classList.remove("in"); }, 600);
    };
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
    [].forEach.call(sec.querySelectorAll(".svx-inc-nav .svx-car-btn"), function (b) { b.addEventListener("click", function () { show(cur + +b.dataset.dir, +b.dataset.dir); }); });
    [].forEach.call(sec.querySelectorAll(".svx-inc-dot"), function (d) { d.addEventListener("click", function () { show(+d.dataset.k); }); });
  });

  // How we work, delivery: the step in the middle of the screen lights up, its name is marked on the pinned list
  // and the line beside the names fills to it
  [].forEach.call(document.querySelectorAll(".hw-del-media video, .svx-frame video"), function (v) {
    v.addEventListener("error", function () { if (v.dataset.fallback) { v.poster = v.dataset.fallback; v.removeAttribute("src"); v.load(); } }, true);
  });
  [].forEach.call(document.querySelectorAll(".hw-del"), function (sec) {
    var steps = [].slice.call(sec.querySelectorAll(".hw-del-steps > li")), names = [].slice.call(sec.querySelectorAll(".hw-del-names li"));
    var list = sec.querySelector(".hw-del-names"), tk = false, cur = -1, loop = 0, seen = false;
    // the active step plays its moment, then replays every 7s while the section is on screen
    sec.classList.add("motion");
    var replay = function () {
      clearTimeout(loop);
      steps.forEach(function (s) { s.classList.remove("play"); });
      if (!seen || cur < 0) return;
      void sec.offsetWidth; steps[cur].classList.add("play");
      loop = setTimeout(replay, 7000);
    };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; replay(); }).observe(sec); else seen = true;
    var paint = function () {
      tk = false; var mid = innerHeight * .5, k = 0;
      steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < mid) k = i; });
      if (k !== cur) { cur = k; replay(); }
      steps.forEach(function (s, i) {
        s.classList.toggle("on", i === k);
        var v = s.querySelector("video"); if (!v) return;
        if (i === k && !still) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
      names.forEach(function (n, i) { n.classList.toggle("on", i <= k); });
      if (list && names.length && names[k]) list.style.setProperty("--p", ((names[k].offsetTop + names[k].offsetHeight / 2) / list.offsetHeight).toFixed(3));
    };
    addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(paint); } }, { passive: true }); addEventListener("resize", paint); paint();
  });

  // How we work, what a project includes: pointing at (or focusing) an item lights its part of the proposal; nothing
  // moves on its own
  [].forEach.call(document.querySelectorAll(".hw-anat"), function (sec) {
    var items = [].slice.call(sec.querySelectorAll(".hw-anat-list li")), parts = [].slice.call(sec.querySelectorAll(".hw-doc-part"));
    var light = function (i) { items.forEach(function (x, j) { x.classList.toggle("on", j === i); }); parts.forEach(function (x, j) { x.classList.toggle("on", j === i); }); };
    items.forEach(function (it, i) { it.addEventListener("pointerenter", function () { light(i); }); });
    var list = sec.querySelector(".hw-anat-list"); if (list) list.addEventListener("pointerleave", function () { light(-1); });
  });

  // How we work, the two ways: each drawing plays once when it comes into view, then rests
  // Two ways: each example plays its sequence when it comes into view, holds the finished state, sinks away and plays
  // again, on a loop while it is on screen (reduced motion: the finished state only)
  [].forEach.call(document.querySelectorAll(".hw-g"), function (g) {
    if (still) { g.classList.add("done"); return; }
    var CYCLE = 7500, LEAVE = 500, timer = 0, on = false, played = false;
    var once = g.classList.contains("fp");   // the first-project scene plays once and rests
    var run = function () {
      g.classList.remove("leave", "play"); void g.offsetWidth; g.classList.add("play");
      if (once) { played = true; return; }
      timer = setTimeout(function () {
        g.classList.add("leave");
        timer = setTimeout(function () { if (on) run(); }, LEAVE);
      }, CYCLE - LEAVE);
    };
    new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting;
      if (vis && !on) { on = true; if (!(once && played)) run(); }
      else if (!vis && on) { on = false; clearTimeout(timer); }
    }, { threshold: .4 }).observe(g);
  });

  // How we work, first project: scrolling draws the scene. The line grows out of the calendar invite and splits to both
  // sides (--l1 stem, --l2 bars, --l3 drops), the two conditions appear, a second line runs down from each (--l4), then
  // the proposal, the assessment and its outputs arrive. Every piece is tied to the scroll position, so scrolling back
  // up takes it away again.
  [].forEach.call(document.querySelectorAll(".fp.sc"), function (fp) {
    var parts = [].slice.call(fp.querySelectorAll("[data-at]")), tk = false;
    var seg = [["--l1", 0.04, 0.14], ["--l2", 0.16, 0.36], ["--l3", 0.40, 0.50]];
    if (still) { parts.forEach(function (el) { el.classList.add("in"); }); seg.forEach(function (x) { fp.style.setProperty(x[0], 1); }); return; }
    var paint = function () {
      tk = false;
      var r = fp.getBoundingClientRect(), vh = innerHeight;
      var p = Math.max(0, Math.min(1, (vh * .8 - r.top) / (vh * .75)));   // 0 when the panel's top is 80% down the screen
      seg.forEach(function (x) { fp.style.setProperty(x[0], Math.max(0, Math.min(1, (p - x[1]) / (x[2] - x[1]))).toFixed(3)); });
      parts.forEach(function (el) { el.classList.toggle("in", p >= +el.dataset.at); });
    };
    addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint); paint();
  });

  // How we work, fit check: ticking a sign of a good fit fills one more segment of the bar and updates the count
  [].forEach.call(document.querySelectorAll(".fc"), function (fc) {
    var rows = [].slice.call(fc.querySelectorAll(".fc-row")), segs = [].slice.call(fc.querySelectorAll(".fc-bar i")), n = fc.querySelector(".fc-n");
    var paint = function () {
      var c = rows.filter(function (r) { return r.getAttribute("aria-pressed") === "true"; }).length;
      segs.forEach(function (s, i) { s.classList.toggle("on", i < c); });
      n.textContent = c; fc.classList.toggle("full", c === rows.length);
    };
    rows.forEach(function (r) { r.addEventListener("click", function () { r.setAttribute("aria-pressed", r.getAttribute("aria-pressed") === "true" ? "false" : "true"); paint(); }); });
    paint();
  });

  // the six steps: the centre line fills as the list scrolls past the middle of the screen
  [].forEach.call(document.querySelectorAll(".svx-steps"), function (ol) {
    var dot = document.createElement("i"); dot.className = "svx-dot"; dot.setAttribute("aria-hidden", "true"); ol.appendChild(dot);   // one dot rides the line
    var tick = false, paint = function () {
      tick = false;
      var r = ol.getBoundingClientRect(), mid = innerHeight * .6;
      ol.style.setProperty("--p", Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3));
    };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint); paint();
  });

  // other service areas: each card's clip plays while it is in view
  var hoverable = matchMedia("(hover: hover)").matches;
  [].forEach.call(document.querySelectorAll(".svx-card-v"), function (card) {
    var v = card.querySelector("video"); if (!v) return;
    // the clip's own first frame shows until it plays; our screen stands in only if the clip is missing
    v.addEventListener("error", function () { if (v.dataset.fallback) { v.poster = v.dataset.fallback; v.removeAttribute("src"); v.load(); } }, true);
    if (still) return;
    var play = function () { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) play(); else v.pause(); }, { threshold: .4 }).observe(card);   // every clip plays while in view
  });

  // other service areas carousel: the buttons scroll by one card; each disables at its end
  [].forEach.call(document.querySelectorAll(".svx-car"), function (sec) {
    var track = sec.querySelector(".svx-car-track"), btns = [].slice.call(sec.querySelectorAll(".svx-car-btn"));
    var upd = function () { btns[0].disabled = track.scrollLeft < 4; btns[1].disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4; };
    btns.forEach(function (b) { b.addEventListener("click", function () {
      var card = track.children[0], step = card ? card.getBoundingClientRect().width + 24 : track.clientWidth * .8;
      track.scrollBy({ left: step * +b.dataset.dir, behavior: still ? "auto" : "smooth" });
    }); });
    track.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  });

})();

// About: the name section as one scroll story. First the belief holds the centre, then it gives way to the trade:
// "Much less" reads into each item on its right ("Much less time"). While the section holds the screen
// the eraser rubs the items out one by one, and after each the next moves up beside "Much less". Then "Much less"
// fades away and the ambition appears in its place. Scrolling back puts everything back.
// Smoothness: the drawn progress glides towards the scroll position (so wheel steps don't jump), and every position is
// measured once, up front, so a frame only writes transforms and clips.
(() => {
  const pin = document.querySelector("[data-trade]");
  if (!pin) return;
  const box = pin.querySelector(".tr"), list = pin.querySelector(".tr-list"), rows = [...list.children], lead = pin.querySelector(".tr-lead"), end = pin.querySelector(".tr-end"), er = pin.querySelector(".tr-eraser");
  const head = pin.querySelector(".tr-head"), row = pin.querySelector(".tr-row");
  const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (m) => m * m * (3 - 2 * m);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { pin.classList.add("still"); return; }
  let W = [], X = [], Y = [], H = 0, EW = 0, EH = 0, top = 0, span = 1;
  const measure = () => {
    list.style.transform = ""; row.style.setProperty("--r", "1");   // measure the trade where it rests, fully in
    const bb = box.getBoundingClientRect();
    rows.forEach((r, i) => { const t = r.querySelector(".tr-less").getBoundingClientRect(); W[i] = t.width + 8; X[i] = t.left - bb.left; Y[i] = t.top - bb.top + t.height * 0.82; });
    H = rows[1] ? rows[1].offsetTop - rows[0].offsetTop : 0;
    EW = er.offsetWidth; EH = er.offsetHeight;
    top = pin.getBoundingClientRect().top + scrollY; span = Math.max(1, pin.offsetHeight - innerHeight);
  };
  let cur = -1, want = 0, raf = 0;
  const draw = (p) => {
    // the belief first, then the trade, then the ambition, each taking the centre in turn
    const h = 1 - ease(clamp((p - 0.1) / 0.08)), rin = ease(clamp((p - 0.17) / 0.07));
    const qa = clamp((p - 0.26) / 0.52), qb = clamp((p - 0.8) / 0.07), qc = clamp((p - 0.88) / 0.08);
    head.style.setProperty("--h", h.toFixed(3)); head.style.visibility = h > 0 ? "visible" : "hidden";
    row.style.setProperty("--r", rin.toFixed(3));
    let active = -1, ax = 0, up = 0;
    // each item's turn: the eraser crosses it (first 80%), then the items below move up a line to sit beside "Much less"
    rows.forEach((row, i) => {
      const t = clamp(qa * rows.length - i), e = clamp(t / 0.8), x = e * W[i];
      row.style.setProperty("--x", x.toFixed(1) + "px");
      if (e > 0 && e < 1) { active = i; ax = x; }
      if (i < rows.length - 1) up += ease(clamp((t - 0.8) / 0.2));
    });
    const dy = -up * H;
    list.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
    // "Much less" fades away on its own (no eraser), and the ambition comes in after it
    lead.style.opacity = (1 - ease(qb)).toFixed(3);
    lead.style.transform = `translate3d(0, ${(-ease(qb) * 12).toFixed(2)}px, 0)`;
    end.style.setProperty("--m", ease(qc).toFixed(3));
    end.style.visibility = qc > 0 ? "visible" : "hidden";
    if (active < 0 || rin < 1) { er.classList.remove("on"); return; }
    // the eraser's foot (30% in from its left) rides the wiping edge, its base on the line's baseline
    er.style.transform = `translate3d(${(X[active] + ax - EW * 0.3).toFixed(2)}px, ${(Y[active] + dy - EH).toFixed(2)}px, 0)`;
    er.classList.add("on");
  };
  const frame = () => {
    raf = 0;
    cur = cur < 0 ? want : cur + (want - cur) * 0.14;
    if (Math.abs(want - cur) < 0.0004) cur = want;
    draw(cur);
    if (cur !== want) raf = requestAnimationFrame(frame);
  };
  const aim = () => { want = clamp((scrollY - top) / span); if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener("scroll", aim, { passive: true });
  const reset = () => { measure(); cur = -1; aim(); };
  addEventListener("resize", reset);
  (document.fonts?.ready || Promise.resolve()).then(reset);
  reset();
})();

// About: the manifesto reads itself as you scroll; words fill from grey to ink (after microdose.studio)
(() => {
  const box = document.querySelector("[data-mf]");
  if (!box) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { box.classList.add("mf-all"); return; }
  const words = [];
  box.querySelectorAll("h2, p").forEach((el) => {
    const parts = el.textContent.split(/(\s+)/);
    el.textContent = "";
    parts.forEach((t) => { if (/^\s+$/.test(t)) { el.append(t); return; } if (!t) return; const w = document.createElement("span"); w.className = "mf-w"; w.textContent = t; el.append(w); words.push(w); });
  });
  let lit = -1, ticking = false;
  const update = () => {
    ticking = false;
    const r = box.getBoundingClientRect(), vh = innerHeight;
    // reading starts as the block top reaches 80% of the screen and ends as its bottom reaches 35%
    const start = vh * 0.8, end = vh * 0.35;
    const p = Math.min(1, Math.max(0, (start - r.top) / ((start - end) + r.height)));
    const n = Math.round(p * words.length);
    if (n === lit) return;
    words.forEach((w, i) => w.classList.toggle("on", i < n)); lit = n;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update); update();
})();

// About hero: the founder's words drawn as square pixels on the dark card. They fly in and assemble when the card comes
// into view, scatter away from the pointer (or a finger) and settle back. The signature writes itself in.
(() => {
  const card = document.querySelector("[data-speech]");
  if (!card) return;
  const cv = card.querySelector(".sp-canvas"), text = card.querySelector(".sp-text p").textContent.trim();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = () => card.classList.add("in");
  new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { show(); start(); io.disconnect(); } }), { threshold: .3 }).observe(card);
  if (reduce || !cv.getContext) { card.classList.add("static"); return; }
  const ctx = cv.getContext("2d");
  let P = [], dpr = 1, W = 0, H = 0, mx = -1e4, my = -1e4, running = false, started = false, raf = 0;

  // lay the words out in the card's own type, then sample them into a grid of pixels
  function build() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const off = document.createElement("canvas"); off.width = cv.width; off.height = cv.height;
    const o = off.getContext("2d");
    o.scale(dpr, dpr); o.fillStyle = "#fff"; o.textBaseline = "alphabetic";
    // the largest size at which the words, wrapped to the card's full width, still fit its height
    const setFont = (sz) => { o.font = `400 ${sz}px Mulish, "Helvetica Neue", Arial, sans-serif`; if ("letterSpacing" in o) o.letterSpacing = `${(-0.035 * sz).toFixed(2)}px`; };
    const wrap = () => { const out = []; let line = ""; text.split(/\s+/).forEach((w) => { const t = line ? line + " " + w : w; if (o.measureText(t).width > W && line) { out.push(line); line = w; } else line = t; }); if (line) out.push(line); return out; };
    let size = 220, lines = [];
    for (; size > 24; size -= 2) { setFont(size); lines = wrap(); if (lines.length * size * 1.08 <= H * 0.96 && lines.every((l) => o.measureText(l).width <= W)) break; }
    const lh = size * 1.08;
    const y0 = (H - lines.length * lh) / 2 + size * 0.85;
    lines.forEach((l, i) => o.fillText(l, 0, y0 + i * lh));
    const gap = Math.max(2, Math.round(size / 18)) * dpr, data = o.getImageData(0, 0, off.width, off.height).data;
    const old = P; P = [];
    for (let y = 0; y < off.height; y += gap) for (let x = 0; x < off.width; x += gap) {
      if (data[(y * off.width + x) * 4 + 3] > 120) {
        const q = old[P.length];
        P.push({ hx: x, hy: y, x: q ? q.x : Math.random() * off.width, y: q ? q.y : Math.random() * off.height, vx: 0, vy: 0, s: gap * 0.78 });
      }
    }
    if (!started) P.forEach((p) => { p.x = p.hx + (Math.random() - .5) * off.width * .9; p.y = p.hy + (Math.random() - .5) * off.height * 1.6; });
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "rgba(255, 255, 255, .94)";
    for (const p of P) ctx.fillRect(p.x, p.y, p.s, p.s);
  }
  function step() {
    raf = 0;
    const R = 110 * dpr, mxd = mx * dpr, myd = my * dpr;
    let moving = false;
    for (const p of P) {
      const dx = p.x - mxd, dy = p.y - myd, d2 = dx * dx + dy * dy;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 7 * dpr; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      p.vx += (p.hx - p.x) * 0.055; p.vy += (p.hy - p.y) * 0.055;
      p.vx *= 0.8; p.vy *= 0.8;
      p.x += p.vx; p.y += p.vy;
      if (Math.abs(p.vx) > 0.05 || Math.abs(p.vy) > 0.05 || Math.abs(p.hx - p.x) > 0.5 || Math.abs(p.hy - p.y) > 0.5) moving = true;
    }
    draw();
    if (moving || mx > -1e3) raf = requestAnimationFrame(step); else running = false;
  }
  const wake = () => { if (!started) return; if (!raf) { running = true; raf = requestAnimationFrame(step); } };
  function start() { if (started) return; started = true; wake(); }
  const at = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; wake(); };
  cv.addEventListener("pointermove", at);
  cv.addEventListener("pointerdown", at);
  cv.addEventListener("pointerleave", () => { mx = my = -1e4; wake(); });
  addEventListener("resize", () => { build(); wake(); });
  (document.fonts?.ready || Promise.resolve()).then(build);
  build();
})();
