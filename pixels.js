// muchless motion system: square pixels. Every transition on the site is the same gesture: a grid of square
// pixels in shades of the brand green fills in at random to cover, and/or clears away at random to reveal.
//   PX.reveal(el)        - the element starts covered and its pixels clear away (used for images as they scroll in)
//   PX.swap(el, change)  - pixels cover the element, `change()` swaps what's under them, then they clear (screen changes)
//   page transitions     - leaving a page fills the screen with pixels; the next page opens by clearing them
// Load in <head> without defer, so an arriving page can be covered before it paints.
// Reduced motion: nothing is covered and nothing moves.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SHADES = ["#f4f5f4", "#eceeec", "#e6e8e6", "#dcdfdc", "#cfd2cf"];   // neutral greys from the system
  const shuffle = (n) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // a pixel layer over a box: draws `shown` of its cells, in a fixed random order
  const layer = (canvas, w, h, size) => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.ceil(w * dpr); canvas.height = Math.ceil(h * dpr);
    const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = Math.max(1, Math.ceil(w / size)), rows = Math.max(1, Math.ceil(h / size));
    const cw = w / cols, ch = h / rows, n = cols * rows, order = shuffle(n);
    const colour = order.map(() => SHADES[(Math.random() * SHADES.length) | 0]);
    const paint = (k) => { // show the first k cells of the order
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < k; i++) { const c = order[i]; ctx.fillStyle = colour[i]; ctx.fillRect((c % cols) * cw, ((c / cols) | 0) * ch, Math.ceil(cw), Math.ceil(ch)); }
    };
    return { n, paint };
  };
  const tween = (dur, step, done) => {
    const t0 = performance.now();
    const f = (now) => { const p = Math.min(1, (now - t0) / dur); step(p); if (p < 1) requestAnimationFrame(f); else done && done(); };
    requestAnimationFrame(f);
  };

  const overlayFor = (el) => {
    let c = el.querySelector(":scope > canvas.px-layer");
    if (!c) {
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      c = document.createElement("canvas"); c.className = "px-layer"; c.setAttribute("aria-hidden", "true");
      c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;border-radius:inherit";
      el.append(c);
    }
    const r = el.getBoundingClientRect();
    const size = Math.max(10, Math.min(28, Math.round(Math.min(r.width, r.height) / 14)));
    return { c, L: layer(c, r.width, r.height, size) };
  };

  const PX = {
    // cover an element at once (before it scrolls in)
    hold(el) { if (reduce) return; const { L } = overlayFor(el); L.paint(L.n); el.dataset.pxHeld = "1"; },
    reveal(el, dur = 650, done) {
      if (reduce) return done && done();
      const { c, L } = overlayFor(el);
      tween(dur, (p) => L.paint(Math.round(L.n * (1 - p))), () => { c.remove(); delete el.dataset.pxHeld; done && done(); });
    },
    swap(el, change, dur = 520) {
      if (reduce) return change();
      const { c, L } = overlayFor(el);
      tween(dur * 0.45, (p) => L.paint(Math.round(L.n * p)), () => {
        change();
        tween(dur * 0.55, (p) => L.paint(Math.round(L.n * (1 - p))), () => c.remove());
      });
    },
  };
  window.PX = PX;

  // ---- page transitions --------------------------------------------------------------------------
  const KEY = "px-nav";
  const screenLayer = () => {
    const c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none";
    document.documentElement.append(c);
    return { c, L: layer(c, innerWidth, innerHeight, Math.max(12, Math.round(Math.max(innerWidth, innerHeight) / 90))) };   // small squares, about 16px on a laptop screen
  };
  if (!reduce) {
    // arriving after a pixel exit: start covered, clear once the page is ready
    let arrive = null;
    try { if (sessionStorage.getItem(KEY)) { sessionStorage.removeItem(KEY); arrive = screenLayer(); arrive.L.paint(arrive.L.n); } } catch (e) {}
    if (arrive) {
      const go = () => tween(560, (p) => arrive.L.paint(Math.round(arrive.L.n * (1 - p))), () => arrive.c.remove());
      if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => setTimeout(go, 40)); else go();
    }
    // leaving: cover the screen, then navigate
    addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;   // in-page anchor
      e.preventDefault();
      const s = screenLayer();
      tween(380, (p) => s.L.paint(Math.round(s.L.n * p)), () => { try { sessionStorage.setItem(KEY, "1"); } catch (err) {} location.href = url.href; });
    });
    // coming back via the back button from the cache: make sure no cover is left on screen
    addEventListener("pageshow", (e) => { if (e.persisted) document.querySelectorAll("html > canvas").forEach((c) => c.remove()); });
  }

  // ---- reveals as images scroll in ---------------------------------------------------------------
  const REVEAL = ".tile, .rtile .rt-img, .case .media .tile, .work .tile, .acc-item.open .acc-shot, .offer, .page-head + * img";
  const init = () => {
    if (reduce || !("IntersectionObserver" in window)) return;
    const els = [...document.querySelectorAll(REVEAL)].filter((el) => el.getBoundingClientRect().height > 40);
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      setTimeout(() => PX.reveal(en.target), Math.random() * 120);
    }), { threshold: 0.25 });
    els.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top > innerHeight * 0.9) { PX.hold(el); io.observe(el); } });
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", init); else init();
})();
