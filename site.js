// Shared behaviour for the skeleton pages: the header docks once the page
// title scrolls under it, and the phone menu opens and closes.
(() => {
  const top = document.querySelector(".top");
  const marker = document.querySelector("main h1");
  if (top && marker) {
    let ticking = false;
    const update = () => {
      ticking = false;
      top.classList.toggle("docked", marker.getBoundingClientRect().top < top.offsetHeight);
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Service areas: highlight the area in view in the sticky list.
  const links = document.querySelectorAll(".area-nav a");
  if (links.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("on", a.dataset.area === e.target.dataset.area));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".area").forEach((el) => io.observe(el));
  }

  const more = document.querySelector(".more");
  if (!more) return;
  const btn = more.querySelector(".more-btn");
  const set = (open) => { more.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(!more.classList.contains("open")));
  more.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  document.addEventListener("pointerdown", (e) => { if (!more.contains(e.target)) set(false); });
})();
