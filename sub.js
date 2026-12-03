// The subtraction story on the homepage (sub.css).
// Scrolling through the pinned wrapper moves through seven steps:
//   0 the mess, drifting
//   1–4 the eraser rubs out one kind of clutter each, with a "Minus the…" line
//   5 what's left folds into one line, and the eraser rubs it down to the mark's short stroke
//   6 the stroke opens into a real product screen
// Scrolling back resets the steps without replaying them.
// With reduced motion there is no pin: a still "before" and "after" side by side.

(() => {
  const pin = document.querySelector(".sub-pin");
  if (!pin) return;
  const stage = pin.querySelector(".sub-stage"), head = pin.querySelector(".sub-copy h2");
  const eraser = stage.querySelector(".st-eraser"), line = stage.querySelector(".st-line"), shot = stage.querySelector(".st-shot");
  const LINES = [
    "Less clicking. Less copying. Less chasing.",
    "Minus the duplicate data entry.",
    "Minus the spreadsheet nobody trusts.",
    "Minus the five logins.",
    "Minus the ‘can you resend that?’ emails.",
    "Five tools. One app. Much less.",
    "We build the software your business actually needs. Nothing more.",
  ];
  const RUB = [[], [".st-inv.two"], [".st-sheet"], [".st-apps"], [".st-mail", ".st-chat"]];
  const FOLD = [".st-sticky", ".st-inv:not(.two)", ".st-tabs"];
  // the mark's proportions: the eraser is 200.82 wide, its foot starts at 59.78, the stroke is 16 tall
  const FOOT = 59.78 / 200.82, STROKE = 141.04 / 200.82, BAR = 16 / 200.82, TALL = 182.82 / 200.82;
  const EASE = "cubic-bezier(.22,1,.36,1)";

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    // a still before and after: the stage as it starts, and a copy at the end
    const after = stage.cloneNode(true);
    after.classList.add("open");
    after.setAttribute("aria-label", "After: one app");
    stage.setAttribute("aria-label", "Before: the everyday mess");
    const pair = document.createElement("div");
    pair.className = "sub-pair";
    stage.replaceWith(pair);
    pair.append(stage, after);
    head.textContent = LINES[5];
    return;
  }

  let shown = 0, run = 0;
  const box = () => stage.getBoundingClientRect();
  const sizes = () => {
    const b = box(), W = b.width * 0.1, h = W * BAR, cy = b.height * 0.52;
    const x1 = b.width * 0.5 + W / 2, x0 = b.width * 0.08;   // the line ends as the mark, centred
    return { b, W, h, cy, x0, x1 };
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /** Puts the eraser with its foot at x on the line. */
  function eraserAt(s, x) {
    eraser.style.left = x - s.W * FOOT + "px";
    eraser.style.top = s.cy + s.h / 2 - s.W * TALL + "px";
  }
  /** The stroke the line ends as, where the shot grows from. */
  function strokeBox(s) {
    const left = s.x1 - s.W * STROKE;
    shot.style.setProperty("--sx", left + "px"); shot.style.setProperty("--sy", s.cy - s.h / 2 + "px");
    shot.style.setProperty("--sw", s.W * STROKE + "px"); shot.style.setProperty("--sh", s.h + "px");
  }
  function lineAt(s, from) {
    line.style.left = from + "px"; line.style.width = s.x1 - from + "px";
    line.style.top = s.cy - s.h / 2 + "px"; line.style.height = s.h + "px";
  }

  /** Shows step n at once, with nothing playing. */
  function still(n) {
    run++;
    const s = sizes();
    stage.querySelectorAll(".it").forEach((el) => {
      el.classList.toggle("gone", RUB.slice(1, n + 1).some((t) => t.some((q) => el.matches(q))));
      el.classList.toggle("fold", n >= 5 && FOLD.some((q) => el.matches(q)));
    });
    strokeBox(s);
    lineAt(s, s.x1 - s.W * STROKE);
    line.style.opacity = n === 5 ? 1 : 0;
    eraserAt(s, s.x1 - s.W * STROKE);
    eraser.style.opacity = n === 5 ? 1 : 0;
    stage.classList.toggle("open", n === 6);
    stage.classList.toggle("drift", n === 0);
  }

  /** Plays the step from n - 1 to n. */
  async function play(n) {
    const id = ++run, s = sizes();
    stage.classList.remove("drift");
    if (n <= 4) {
      for (const q of RUB[n]) {
        const el = stage.querySelector(q), r = el.getBoundingClientRect();
        const y = r.top + r.height / 2 - s.b.top + s.W * TALL * 0.55;
        eraser.style.opacity = 1;
        el.classList.add("gone");
        await eraser.animate([{ left: r.left - s.b.left - s.W * 0.4 + "px", top: y - s.W * TALL + "px" }, { left: r.right - s.b.left - s.W * 0.6 + "px", top: y - s.W * TALL + "px" }],
          { duration: 620, easing: EASE, fill: "forwards" }).finished.catch(() => {});
        if (id !== run) return;
      }
      eraser.getAnimations().forEach((a) => a.cancel());
      eraser.style.opacity = 0;
      return;
    }
    if (n === 5) {
      // fold what's left into the line, then rub the line down to the stroke
      stage.querySelectorAll(FOLD.join(",")).forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--fy", s.b.top + s.cy - (r.top + r.height / 2) + "px");
        el.classList.add("fold");
      });
      lineAt(s, s.x0); strokeBox(s);
      await wait(380); if (id !== run) return;
      line.style.opacity = 1;
      eraserAt(s, s.x0);
      eraser.getAnimations().forEach((a) => a.cancel());
      eraser.style.opacity = 1;
      await wait(260); if (id !== run) return;
      const from = s.x0, to = s.x1 - s.W * STROKE, t0 = performance.now(), dur = 1100;
      await new Promise((done) => {
        const step = (now) => {
          if (id !== run) return done();
          const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3), x = from + (to - from) * e;
          eraserAt(s, x); lineAt(s, x);
          t < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      });
      return;
    }
    if (n === 6) { strokeBox(s); void shot.offsetWidth; stage.classList.add("open"); }
  }

  function setHead(n) {
    head.classList.add("swap");
    setTimeout(() => { head.textContent = LINES[n]; head.classList.remove("swap"); }, 200);
  }

  function update() {
    const r = pin.getBoundingClientRect(), span = r.height - innerHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    const n = Math.min(6, Math.floor(p * 7.2));
    if (n === shown) return;
    if (n === shown + 1) play(n); else still(n);
    shown = n;
    setHead(n);
  }

  still(0);
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", () => still(shown));
  update();
})();
