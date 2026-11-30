// Final call to action: the product screens wait in a line on either side of the monitor, three and a
// half on each side, and step through it right to left while the banner is on screen. The monitor is
// an empty frame; the card placed behind it is its screen. Reduced motion: the line stays still.
(() => {
  const el = document.querySelector(".cta");
  const art = el && el.querySelector(".cta-art");
  const screen = el && el.querySelector(".mon-screen");
  if (!art || !screen) return;
  const src = [...screen.querySelectorAll("img")];
  if (src.length < 2) return;

  const reel = document.createElement("div");
  reel.className = "cta-reel";
  const track = document.createElement("div");
  track.className = "cta-track";
  // enough copies that the cards wrapping round from one end to the other do it out of sight
  const cards = [];
  while (cards.length < 12) src.forEach((img) => {
    const k = img.cloneNode(); k.className = ""; k.alt = ""; k.loading = "eager";
    cards.push(k); track.appendChild(k);
  });
  const N = cards.length;
  reel.appendChild(track);
  art.insertBefore(reel, art.firstChild);
  el.classList.add("reel");

  const R = 1, GAP = 14;   // waiting screens all one size (R = 1); space between them
  const size = (a) => s * Math.pow(R, a - 1);
  let i = 0, w = 0, s = .3, first = 0;
  const offset = (j) => { let d = (j - i) % N; if (d < -N / 2) d += N; if (d >= N / 2) d -= N; return d; };
  const last = new Map();
  const place = (instant) => {
    cards.forEach((c, j) => {
      const d = offset(j), a = Math.abs(d);
      // each step further from the monitor is smaller: the next screen is the biggest one waiting
      let x = 0;
      if (a) { x = w / 2 + first; for (let k = 1; k < a; k++) x += size(k) * w + GAP; x = Math.sign(d) * (x + (size(a) * w) / 2); }
      // a card wrapping from one end of the line to the other jumps without animating
      const wrap = last.has(c) && Math.abs(last.get(c) - d) > 1;
      c.classList.toggle("jump", instant || wrap);
      c.style.transform = `translateX(${x}px) scale(${a ? size(a) : 1})`;
      c.classList.toggle("on", d === 0);
      last.set(c, d);
    });
    void track.offsetWidth;
    cards.forEach((c) => c.classList.remove("jump"));
  };
  const measure = () => {
    const sr = screen.getBoundingClientRect(), r = reel.getBoundingClientRect();
    const bezel = (screen.parentElement.getBoundingClientRect().width - sr.width) / 2;
    w = sr.width; first = bezel + 18;
    // size the waiting screens (all one size) so three and a half fit between the monitor and the edge of the card
    const room = Math.min(sr.left - r.left, r.right - sr.right) - bezel - 18;
    // on phones there is no room beside the display, so the neighbours keep a readable size and run off the edges
    const phone = innerWidth < 768;
    const floor = phone ? .42 : .45;   // keep the neighbours readable; extra ones run into the fade
    s = Math.min(.6, Math.max(floor, (room - 3 * GAP) / (w * (1 + R + R * R + .5 * R * R * R))));
    cards.forEach((c) => { c.style.width = w + "px"; });
    track.style.left = sr.left - r.left + "px";
    track.style.top = sr.top - r.top + "px";
    place(true);
  };
  measure();
  addEventListener("resize", measure);
  // the display photo and logo load lazily and move the screen when they arrive, so measure again
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(art);
  art.querySelectorAll("img").forEach((im) => { if (!im.complete) im.addEventListener("load", measure); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let timer = 0;
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(() => { i = (i + 1) % N; place(false); }, 2000);
  }, { threshold: 0.3 }).observe(el);
})();
