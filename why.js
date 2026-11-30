// "Why muchless" motion: the reason nearest the middle of the screen is in focus; rules draw in as each
// reason first comes into view. Reduced motion: everything shows, nothing moves.
(() => {
  const why = document.querySelector(".why");
  if (!why) return;
  const items = [...why.querySelectorAll("li")];
  if (!items.length) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((li) => li.classList.add("seen", "on"));
    return;
  }
  why.classList.add("moving");

  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } });
  }, { threshold: 0.2 });
  items.forEach((li) => seen.observe(li));

  // focus the reason whose middle is closest to a line just above the middle of the screen
  let ticking = false;
  const focus = () => {
    ticking = false;
    const line = innerHeight * 0.48;
    let best = null, dist = Infinity;
    items.forEach((li) => {
      const r = li.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - line);
      if (d < dist) { dist = d; best = li; }
    });
    // nothing in focus while the list is well off screen
    const box = why.querySelector("ol").getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) best = null;
    items.forEach((li) => li.classList.toggle("on", li === best));
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(focus); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  focus();
})();
