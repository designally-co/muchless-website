// Hero screens: a row of interface screens that scrolls slowly by itself and
// can be grabbed and dragged (or flung) sideways. The row holds two copies of
// the screens, so it wraps round without a gap.
//
// It pauses its own scrolling only while dragged, and when the hero is
// off screen. People who prefer reduced motion can still drag it; it just
// doesn't move on its own.

(() => {
  const box = document.querySelector(".screens");
  const track = box?.querySelector(".screens-track");
  if (!track) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LAP = 60;                         // seconds for one full lap when left alone
  let half = 0, x = 0, v = 0;             // loop length, offset, fling velocity (px/s)
  let dragging = false, hovered = false, onScreen = true;
  let lastX = 0, lastT = 0, moved = 0;

  const measure = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    half = track.scrollWidth / 2 + gap / 2;  // width of one copy, including its gap
  };
  new ResizeObserver(measure).observe(track);
  measure();

  track.querySelectorAll("img").forEach((img) => { img.draggable = false; });

  const wrap = () => { if (half) { x %= half; if (x > 0) x -= half; } };
  const paint = () => { track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`; };

  box.addEventListener("pointerenter", () => { hovered = true; });
  box.addEventListener("pointerleave", () => { hovered = false; });
  box.addEventListener("pointerdown", (e) => {
    dragging = true; v = 0; moved = 0;
    lastX = e.clientX; lastT = performance.now();
    box.setPointerCapture(e.pointerId);
    box.classList.add("dragging");
  });
  box.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX, dt = Math.max(1, now - lastT);
    x += dx; moved += Math.abs(dx); wrap(); paint();
    v = 0.8 * v + 0.2 * (dx / dt) * 1000;  // smoothed, for the fling
    lastX = e.clientX; lastT = now;
  });
  const release = () => { dragging = false; box.classList.remove("dragging"); };
  // A press without a drag is a click: open the case study the screen comes from.
  box.addEventListener("pointerup", (e) => {
    release();
    if (moved > 6) return;
    const fig = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.matches?.("figure[data-href]"));
    if (fig) location.href = fig.dataset.href;
  });
  box.addEventListener("pointercancel", release);

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(box);

  let prev = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!dragging && onScreen && !document.hidden) {
      const auto = still ? 0 : -half / LAP;             // drift left (keeps going on hover)
      x += (auto + v) * dt;
      v *= Math.pow(0.04, dt);                         // the fling slows to a stop
      if (Math.abs(v) < 4) v = 0;
      wrap(); paint();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
