// Hero: a week's worth of busywork, rubbed out one line at a time.
//
// Each chore sits on a line, like the stroke under the eraser in the logo.
// The Muchless eraser (the Figma "initial" shape) drops onto the start of the
// line and travels along it, erasing the words behind it; the row then folds
// away and one of the reducing bars shrinks. When every chore is gone the
// payoff line appears, then the list comes back and it starts again.
//
// Hover (or focus) a chore to erase it straight away.
// It pauses when the hero is off screen, and doesn't run for people who
// prefer reduced motion: they see the list as it is.

(() => {
  const box = document.querySelector(".chores");
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const BODY = "M0 -59.78L123.04 -182.82L200.82 -105.04L95.78 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z";
  const FOOT = 95.78 / 200.82;                 // right end of the eraser's foot, as a share of its width
  const rows = [...box.querySelectorAll(".chore")];
  const bars = [...box.querySelectorAll(".bars i")];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // pause while the hero is off screen or the tab is hidden
  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(box);
  const awake = async () => { while (!onScreen || document.hidden) await sleep(250); };

  // one eraser per row, so a hovered row can start while another finishes
  for (const row of rows) {
    const er = document.createElement("span");
    er.className = "eraser";
    er.setAttribute("aria-hidden", "true");
    er.innerHTML = `<svg viewBox="0 -182.82 200.82 182.82"><path fill="currentColor" fill-rule="evenodd" d="${BODY}"/></svg>`;
    row.querySelector(".row").append(er);
    row.tabIndex = 0;                          // so keyboard users can trigger it too
  }

  const tween = (ms, fn) => new Promise((resolve) => {
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / ms);
      fn(p);
      p < 1 ? requestAnimationFrame(step) : resolve();
    };
    requestAnimationFrame(step);
  });

  const busy = new Set();
  let removed = 0;

  const erase = async (row) => {
    if (busy.has(row) || row.classList.contains("gone")) return;
    busy.add(row);
    const ink = row.querySelector(".ink");
    const er = row.querySelector(".eraser");
    const w = ink.offsetWidth;
    const ew = er.offsetWidth;
    const at = (x, y, o) => {
      er.style.transform = `translate(${(x - ew * FOOT).toFixed(1)}px, ${y.toFixed(1)}px)`;
      er.style.opacity = o.toFixed(3);
    };
    // land on the start of the line
    await tween(260, (p) => at(0, -22 * (1 - easeOut(p)), easeOut(p)));
    // travel along it, erasing behind the foot
    await tween(520 + w * 1.6, (p) => {
      const x = ease(p) * w;
      ink.style.clipPath = `inset(-24px -8px -8px ${x.toFixed(1)}px)`;
      at(x, 0, 1);
    });
    // lift off, fold the row away, shrink a bar
    await tween(220, (p) => at(w, -16 * easeOut(p), 1 - p));
    row.classList.add("gone");
    bars[removed]?.classList.add("small");
    removed++;
    busy.delete(row);
  };

  const reset = async () => {
    box.classList.remove("done");
    await sleep(400);
    removed = 0;
    bars.forEach((b) => b.classList.remove("small"));
    for (const row of rows) {
      row.querySelector(".ink").style.clipPath = "";
      row.querySelector(".eraser").style.opacity = "0";
      row.classList.remove("gone");
      await sleep(90);                         // the rows come back one after another
    }
  };

  let hovered = null;
  rows.forEach((row) => {
    const go = () => { hovered = row; erase(row); };
    row.addEventListener("mouseenter", go);
    row.addEventListener("focus", go);
  });

  (async () => {
    await sleep(900);
    for (;;) {
      await awake();
      const next = rows.find((r) => !r.classList.contains("gone") && !busy.has(r));
      if (next) {
        await erase(next);
        await sleep(hovered ? 200 : 650);
        hovered = null;
        continue;
      }
      if (busy.size) { await sleep(100); continue; }
      box.classList.add("done");               // every chore gone: the payoff
      await sleep(2800);
      await awake();
      await reset();
      await sleep(900);
    }
  })();
})();
