// Hero, ripple version: nine product screens set out in a diamond. Every few seconds a ripple
// starts from one screen (the centre, or one picked at random) and runs outwards; as the wave
// reaches each screen it dips, swaps to the next screen in the queue and settles back.
// Each screen links to the case study it comes from.
// Pauses while the hero is off screen or the tab is hidden. People who prefer reduced motion
// get a slow, plain cross-fade instead of the ripple.

(() => {
  const box = document.querySelector(".ripple");
  if (!box) return;
  const tiles = [...box.querySelectorAll(".rp-tile")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // light and dark take turns, so every set of nine mixes them; projects are spread apart
  // [image, description, case study, phone?]. Light and dark take turns, with a phone screen every third
  const POOL = [
    ["img/hero/01-orders.jpg", "Kinventory orders at every stage", "kindeum.html"],
    ["img/kr/board.jpg", "KD Recruit: the hiring board", "kd-recruit.html"],
    ["img/hero/09-client-avoid-2.jpg", "Article Studio on a phone: find a topic", "article-studio.html", 1],
    ["img/hero/10-brand-portal.jpg", "Brand Guideline Portal: enter your access code", "brand-guideline-portal.html"],
    ["img/hero/16-survey-home.jpg", "Survey Platform: all client projects", "survey.html"],
    ["img/hero/02-order-detail.jpg", "Kinventory order detail on a phone", "kindeum.html", 1],
    ["img/hero/05-team-projects.jpg", "Survey Platform: start a new project", "survey.html"],
    ["img/hero/12-recruit-today.jpg", "KD Recruit: today’s hiring at a glance", "kd-recruit.html"],
    ["img/hero/11-brand-portal-phone.jpg", "Brand Guideline Portal on a phone", "brand-guideline-portal.html", 1],
    ["img/hero/08-frame-6.jpg", "Article Studio researching a topic", "article-studio.html"],
    ["img/kr/rtw.jpg", "KD Recruit: right-to-work checks", "kd-recruit.html"],
    ["img/hero/06-client-mood.jpg", "Brand questionnaire on a phone: mood and impression", "", 1],
    ["img/hero/03-assistant.jpg", "Kinventory with the assistant open", "kindeum.html"],
    ["img/hero/14-recruit-pipeline.jpg", "KD Recruit: the pipeline for one role", "kd-recruit.html"],
    ["img/hero/04-connections.jpg", "Kinventory on a phone: connected tools", "kindeum.html", 1],
    ["img/hero/13-recruit-candidate.jpg", "KD Recruit: a candidate’s AI screening score", "kd-recruit.html"],
    ["img/kr/visits.jpg", "KD Recruit: interviews and trial shifts", "kd-recruit.html"],
    ["img/hero/07-client-avoid.jpg", "Brand questionnaire on a phone: what to avoid", "", 1],
    ["img/kr/job.jpg", "KD Recruit: a job and its applicants", "kd-recruit.html"],
    ["img/kr/assistant.jpg", "KD Recruit: the hiring assistant", "kd-recruit.html"],
  ];
  let next = tiles.length % POOL.length;

  // a phone screen narrows its frame to a phone's shape (the frame stays centred in its place in the diamond)
  const put = (tile, [src, alt, href, phone]) => {
    if (href) tile.href = href; else tile.removeAttribute("href");
    tile.setAttribute("aria-label", alt);
    tile.classList.toggle("phone", !!phone);
    const img = new Image(); img.src = src; img.alt = ""; img.decoding = "async";
    return img;
  };
  // each set of nine is dealt to the frames in a random order, so phones turn up in different places
  const deal = (items) => { for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; } return items; };
  const first = deal(tiles.map((_, i) => POOL[i % POOL.length]));
  tiles.forEach((t, i) => { t.replaceChildren(put(t, first[i])); });
  // warm the cache so a swap never shows an empty frame
  POOL.forEach(([src]) => { const i = new Image(); i.src = src; });

  const swap = (tile, item, fadeMs) => {
    const old = tile.querySelector("img:last-of-type");
    const img = put(tile, item);
    img.className = "rp-new";
    tile.append(img);
    img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fadeMs, easing: "ease", fill: "forwards" })
      .finished.then(() => { img.className = ""; old?.remove(); });
  };

  const wave = () => {
    const batch = deal(tiles.map(() => { const it = POOL[next]; next = (next + 1) % POOL.length; return it; }));
    if (still) { tiles.forEach((t, i) => swap(t, batch[i], 900)); return; }
    // the ripple starts from the centre every other time, otherwise from a random screen
    const from = wave.n++ % 2 ? tiles[Math.floor(Math.random() * tiles.length)] : tiles[Math.floor(tiles.length / 2)];
    const r0 = from.getBoundingClientRect(), b = box.getBoundingClientRect();
    const ox = r0.left + r0.width / 2, oy = r0.top + r0.height / 2, step = r0.width;
    // a faint lime ring spreads from where the ripple starts
    const ring = document.createElement("i");
    ring.className = "rp-ring";
    ring.style.left = ox - b.left + "px"; ring.style.top = oy - b.top + "px";
    box.append(ring);
    ring.animate([{ transform: "translate(-50%,-50%) scale(0)", opacity: .7 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }],
      { duration: 1600, easing: "cubic-bezier(.2,.7,.3,1)" }).finished.then(() => ring.remove());
    tiles.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      const dx = r.left + r.width / 2 - ox, dy = r.top + r.height / 2 - oy, d = Math.hypot(dx, dy);
      const push = d ? 10 / d : 0;   // nudged a few pixels away from the ripple's start, as if pushed by it
      t.animate([
        { transform: "none" },
        { transform: `translate(${dx * push}px, ${dy * push}px) scale(.86)`, offset: .4 },
        { transform: "scale(1.03)", offset: .75 },
        { transform: "none" },
      ], { duration: 900, delay: (d / step) * 140, easing: "cubic-bezier(.4,0,.2,1)" });
      setTimeout(() => swap(t, batch[i], 320), (d / step) * 140 + 330);
    });
  };
  wave.n = 0;

  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(box);
  setInterval(() => { if (onScreen && !document.hidden) wave(); }, still ? 6000 : 4200);
})();
