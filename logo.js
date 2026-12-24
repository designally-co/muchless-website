// Logo animation, following the storyboard:
//   1. a long line rises into place
//   2. the eraser comes down onto the left end of the line
//   3. the eraser moves right along the line, rubbing it out behind it,
//      until only the logo's short stroke is left in front of it
//   4. eraser and stroke glide back into place and the name "muchless" appears
// It always ends on the supplied logo.
//
// Usage: <a class="logo" data-intro ...><img class="mark" ...></a>
//   The <img> logos stay as the fallback; this script swaps in an inline SVG
//   built from the same artwork (img/muchless-logo-ink.svg).
//   data-intro plays it on page load. Hovering the logo plays it again.
//   People who prefer reduced motion just see the logo.
//
// First-visit loader: on the first page of a browser session the same animation
// plays full screen with a 0–100% count; at 100% the count turns into the name
// and the page opens. Add ?intro to a URL to see it again.

(() => {
  const TEXTURE = new URL("texture.js?v=1", document.currentScript.src).href;   // same folder as this script
  const VIEW = "0 -182.82 748.94 185.02";
  // The supplied symbol as two pieces:
  //   BODY: the eraser on its own, as drawn in Figma (Graphic elements / "initial"),
  //         a closed shape whose foot reaches the baseline
  //   the line: a plain bar with square ends, starting at the left of the eraser's foot
  // BODY + bar(LINE_START, STROKE_END) is exactly the supplied symbol.
  const LINE_START = 59.78;    // left end of the eraser's foot on the baseline
  const STROKE_END = 200.82;   // end of the short stroke in the logo
  const TRAVEL = 370;          // how far the eraser travels along the line
  const LINE_END = STROKE_END + TRAVEL;   // the long line, before any of it is erased
  const BODY = "M0 -59.78L123.04 -182.82L200.82 -105.04L95.78 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z";
  const bar = (x0, x1) => `M${x0.toFixed(2)} -16H${x1.toFixed(2)}V0H${x0.toFixed(2)}Z`;   // square ends
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  // Load this script in <head> (not deferred): it hides the fallback <img> on
  // intro pages straight away, so the full logo doesn't flash before the animation.
  if (!reduce) {
    const style = document.createElement("style");
    style.textContent = "a.logo[data-intro] img.mark { visibility: hidden; }";
    document.head.append(style);
  }

  // First-visit loader: once per browser session (add ?intro to the URL to see it again).
  // The page stays hidden behind it until the loader has played and the page has loaded.
  let seen = false;
  try { seen = sessionStorage.getItem("ml-intro") === "1"; } catch { /* storage blocked: show it */ }
  const LOADER = !reduce && (!seen || new URLSearchParams(location.search).has("intro"));
  // the loader is always the light pairing: ink graphic on white [background, graphic]
  const LOADER_PAIR = ["#ffffff", "#222522"];
  if (LOADER) {
    document.documentElement.classList.add("ml-loading");
    document.documentElement.style.background = LOADER_PAIR[0];   // the colour shows from the first paint
    const style = document.createElement("style");
    style.textContent = `
      html.ml-loading { overflow: hidden; }
      html.ml-loading body { visibility: hidden; }
      .ml-loader { visibility: visible; position: fixed; inset: 0; z-index: 2000; display: grid; place-items: center;
        background: var(--bg, #fff); color: var(--ink, #222522);
        transition: opacity .6s cubic-bezier(0.22, 1, 0.36, 1), transform .6s cubic-bezier(0.22, 1, 0.36, 1); }
      .ml-loader canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
      .ml-loader svg { position: relative; width: min(56vw, 520px); height: auto; overflow: visible; }
      .ml-loader.done { opacity: 0; transform: translateY(-24px); pointer-events: none; }
      .ml-loader text { font-family: "Mulish", Arial, sans-serif; font-weight: 800; font-variant-numeric: tabular-nums; }`;
    document.head.append(style);
    // never leave the page hidden if something goes wrong
    setTimeout(() => { document.documentElement.classList.remove("ml-loading"); document.documentElement.style.background = ""; }, 9000);
  }

  const el = (name, attrs = {}) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // in-out cubic
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const build = (link, wordmark) => {
    const svg = el("svg", { viewBox: VIEW, width: "120", height: "29.65", class: "mark", role: "img", "aria-label": "muchless", overflow: "visible" });
    const g = el("g", { fill: "currentColor" });
    // one line, one eraser, one name: each is moved or reshaped, never swapped,
    // so there is nothing to jump between frames
    const line = el("path", { d: bar(LINE_START, STROKE_END) });
    const eraser = el("path", { d: BODY, "fill-rule": "evenodd" });
    const name = el("path", { d: wordmark });
    g.append(line, eraser, name);
    svg.append(g);

    link.querySelectorAll("img.mark").forEach((img) => img.remove());
    link.prepend(svg);

    // E: how far the eraser has moved along the line; G: how far the finished
    // symbol has glided back into its place in the logo
    const set = (lineY, lineOp, E, G, eraserY, eraserOp, nameOp) => {
      line.setAttribute("transform", `translate(${(-G).toFixed(2)} ${lineY.toFixed(2)})`);
      line.setAttribute("opacity", lineOp.toFixed(3));
      line.setAttribute("d", bar(LINE_START + E, LINE_END));   // erased behind the eraser
      eraser.setAttribute("transform", `translate(${(E - G).toFixed(2)} ${eraserY.toFixed(2)})`);
      eraser.setAttribute("opacity", eraserOp.toFixed(3));
      name.setAttribute("opacity", nameOp.toFixed(3));
    };

    // Timeline (ms). The four stages:
    //   1. the long line rises into place
    //   2. the eraser comes down onto the left end of the line
    //   3. the eraser moves right along the line, rubbing it out behind it,
    //      until only the logo's short stroke is left in front of it
    //   4. eraser and stroke glide back into their place in the logo; the name appears
    const T = { line: [0, 520], drop: [340, 900], erase: [1040, 1940], glide: [1940, 2560], name: [2240, 2700] };
    const at = (t, [a, b]) => clamp((t - a) / (b - a));

    let running = false;
    const play = () => {
      if (running || reduce) return;
      running = true;
      const start = performance.now();
      const frame = (now) => {
        const t = now - start;
        const l = easeOut(at(t, T.line));
        const d = easeOut(at(t, T.drop));
        const e = ease(at(t, T.erase));
        const g = ease(at(t, T.glide));
        const n = easeOut(at(t, T.name));
        set(
          28 * (1 - l), l,                                  // line rises in
          TRAVEL * e, TRAVEL * g,                           // eraser moves right, then all glides back
          -70 * (1 - d), d,                                 // eraser comes down onto the line
          n,                                                // name fades in last
        );
        if (t < T.name[1]) requestAnimationFrame(frame);
        else {
          line.removeAttribute("transform"); line.removeAttribute("opacity");
          eraser.removeAttribute("transform"); eraser.removeAttribute("opacity");
          name.removeAttribute("opacity");
          line.setAttribute("d", bar(LINE_START, STROKE_END));
          running = false;
        }
      };
      set(28, 0, 0, 0, -70, 0, 0);
      requestAnimationFrame(frame);
    };

    link.addEventListener("mouseenter", play);
    link.addEventListener("focus", play);
    if (link.hasAttribute("data-intro")) play();
  };

  // Loader: the same animation, large and centred over a blank page, with a
  // 0–100% count while the eraser rubs out the line. At 100% the eraser has
  // reached the logo stage (just the short stroke left); "100%" is replaced by
  // the name "muchless", the logo glides into place and the page opens.
  const NAME_X = 224.8;        // where the name starts in the supplied logo
  const runLoader = (wordmark) => new Promise((resolve) => {
    const box = document.createElement("div");
    box.className = "ml-loader";
    box.style.background = LOADER_PAIR[0];
    box.style.color = LOADER_PAIR[1];
    box.setAttribute("role", "progressbar");
    box.setAttribute("aria-label", "Loading");
    box.setAttribute("aria-valuemin", "0");
    box.setAttribute("aria-valuemax", "100");
    const svg = el("svg", { viewBox: VIEW, "aria-hidden": "true" });
    const g = el("g", { fill: "currentColor" });
    const line = el("path", { d: bar(LINE_START, LINE_END) });
    const eraser = el("path", { d: BODY, "fill-rule": "evenodd" });
    // the count waits just past the end of the line: when the eraser stops, it is
    // exactly where the name sits in the logo, so "100%" turns into "muchless" in place
    // At 100% the count rolls up out of a window and the name rolls up into it.
    const slot = el("g");
    const defs = el("defs");
    const win = el("clipPath", { id: "ml-loader-window" });
    win.append(el("rect", { x: NAME_X - 20, y: "-150", width: "900", height: "166" }));
    defs.append(win);
    const roll = el("g", { "clip-path": "url(#ml-loader-window)" });
    const count = el("text", { x: NAME_X, y: "0", "font-size": "132" });
    count.textContent = "0%";
    const name = el("path", { d: wordmark });
    roll.append(count, name);
    slot.append(roll);
    g.append(line, eraser, slot);
    svg.append(defs, g);
    box.append(svg);
    document.body.append(box);

    // the pixel texture (texture.js) fills the page behind the logo as the count goes up;
    // the loader never waits for it
    let fill = 0, texture = null;
    const pixels = document.createElement("script");
    pixels.src = TEXTURE;
    pixels.onload = () => {
      if (!box.isConnected) return;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      box.prepend(canvas);
      texture = window.MLTexture.create(canvas, { field: "fill", pixels: "#a9d924,#b9e632,#c2f03c,#d4f983", pitch: 8, progress: () => fill });
    };
    document.head.append(pixels);

    let loaded = document.readyState === "complete";
    addEventListener("load", () => { loaded = true; }, { once: true });

    const L = { line: [0, 520], drop: [340, 900], erase: [1040, 2840] };
    const at = (t, [a, b]) => clamp((t - a) / (b - a));
    let done = 0;                                   // time the count reached 100%
    const start = performance.now();
    const frame = (now) => {
      const t = now - start;
      const l = easeOut(at(t, L.line)), d = easeOut(at(t, L.drop));
      let e = ease(at(t, L.erase));
      if (!loaded) e = Math.min(e, 0.99);           // wait at 99% until the page has really loaded
      const pct = Math.round(e * 100);
      fill = e;
      if (pct === 100 && !done) done = now;
      const SWAP = 560, GLIDE = 620;
      const swap = done ? ease(clamp((now - done) / SWAP)) : 0;              // 100% rolls up, muchless rolls in from below
      const g2 = done ? ease(clamp((now - done - SWAP) / GLIDE)) : 0;        // glide into place
      const E = TRAVEL * e, G = TRAVEL * g2;

      line.setAttribute("transform", `translate(${(-G).toFixed(2)} ${(28 * (1 - l)).toFixed(2)})`);
      line.setAttribute("opacity", l.toFixed(3));
      line.setAttribute("d", bar(LINE_START + E, LINE_END));
      eraser.setAttribute("transform", `translate(${(E - G).toFixed(2)} ${(-70 * (1 - d)).toFixed(2)})`);
      eraser.setAttribute("opacity", d.toFixed(3));
      slot.setAttribute("transform", `translate(${(TRAVEL - G).toFixed(2)} 0)`);   // waits past the end of the line
      count.textContent = pct + "%";
      const RISE = 150;                                                       // one window height
      // the count travels further than the window is tall and fades on the way out,
      // so no part of it (like the bottom of the %) lingers at the top edge
      count.setAttribute("transform", `translate(0 ${(-(RISE + 60) * swap).toFixed(2)})`);
      count.setAttribute("opacity", (l * (1 - clamp((swap - 0.4) / 0.5))).toFixed(3));
      name.setAttribute("transform", `translate(0 ${(RISE * (1 - swap)).toFixed(2)})`);
      box.setAttribute("aria-valuenow", String(pct));

      if (!done || now - done < SWAP + GLIDE + 260) requestAnimationFrame(frame);
      else {
        // open the page
        document.documentElement.classList.remove("ml-loading");
        document.documentElement.style.background = "";
        box.classList.add("done");
        try { sessionStorage.setItem("ml-intro", "1"); } catch { /* fine */ }
        setTimeout(() => { if (texture) texture.stop(); box.remove(); resolve(); }, 650);
      }
    };
    requestAnimationFrame(frame);
  });

  const init = async () => {
    const links = document.querySelectorAll("a.logo");
    let d = null;
    try {
      const txt = await (await fetch("img/muchless-logo-ink.svg")).text();
      d = new DOMParser().parseFromString(txt, "image/svg+xml").querySelectorAll("path")[1]?.getAttribute("d");
    } catch { /* keep the <img> logo */ }
    if (!d) { document.documentElement.classList.remove("ml-loading"); document.documentElement.style.background = ""; return; }
    // the loader already plays the logo, so the header doesn't play it again
    if (LOADER) links.forEach((link) => link.removeAttribute("data-intro"));
    links.forEach((link) => build(link, d));
    if (LOADER) await runLoader(d);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
