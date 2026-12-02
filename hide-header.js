// The header is not sticky on any screen. It slides away as the reader scrolls down, comes back (collapsed
// into the dark pill once past the top) as soon as they scroll up, and stays until they scroll down again
// (after Bricx). It never hides near the top of the page or while a menu is open.
(() => {
  const top = document.querySelector(".top");
  if (!top) return;
  let last = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, dy = y - last;
    const menuOpen = top.classList.contains("menu-open") || top.querySelector(".more.open") || document.documentElement.classList.contains("bk-lock");   // or a booking panel
    if (y < 80 || menuOpen) top.classList.remove("top-hidden");
    else if (dy > 4) top.classList.add("top-hidden");
    else if (dy < -4) top.classList.remove("top-hidden");
    if (Math.abs(dy) > 4) last = y;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
})();
