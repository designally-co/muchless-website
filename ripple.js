// Hero, ripple version: a straight grid of product screens that fills the whole hero (behind the header
// and the text) and fades out at the edges, so it reads as an endless wall of work. Every few seconds a
// small, slow ripple starts from a random screen and runs out to its neighbours; as it reaches each
// one, the screen sinks away until it is gone, changes, and grows back in.
// Desktop and phone screens keep their own slots, so the grid and its gaps never change.
// Each screen links to the case study it comes from.
// Pauses while the hero is off screen or the tab is hidden. People who prefer reduced motion
// get a slow, plain cross-fade instead of the ripple.

(() => {
  const box = document.querySelector(".ripple");
  if (!box) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  POOL.forEach(([src]) => { const i = new Image(); i.src = src; });   // warm the cache so a swap never shows an empty frame

  // two queues: desktop screens only ever go into desktop slots, phone screens into phone slots
  const QUEUE = { desk: POOL.filter((x) => !x[3]), phone: POOL.filter((x) => x[3]) };
  const at = { desk: Math.floor(Math.random() * QUEUE.desk.length), phone: Math.floor(Math.random() * QUEUE.phone.length) };
  const take = (kind) => { const q = QUEUE[kind], it = q[at[kind]]; at[kind] = (at[kind] + 1) % q.length; return it; };
  // the next screen of that kind that isn't already showing close by (so neighbours never repeat)
  // `own` is the screen the slot shows now: it is never picked again, even when every other screen is close by.
  const takeAvoiding = (kind, avoid, own) => {
    for (let k = 0; k < QUEUE[kind].length; k++) { const it = take(kind); if (!avoid.has(it[0]) && it[0] !== own) return it; }
    for (let k = 0; k < QUEUE[kind].length; k++) { const it = take(kind); if (it[0] !== own) return it; }
    return take(kind);
  };
  const shown = (t) => t.dataset.src;
  const deal = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const put = (tile, [src, alt, href, phone]) => {
    if (href) tile.href = href; else tile.removeAttribute("href");
    tile.setAttribute("aria-label", alt);
    tile.dataset.src = src;
    const img = new Image(); img.src = src; img.alt = ""; img.decoding = "async";
    return img;
  };

  // Lay the grid out from the centre, row by row. Each row repeats desktop, desktop, phone, starting one
  // place further along than the row above, with the same gap everywhere. A spare row and slot all round
  // keep the edges from showing.
  let tiles = [];
  const build = () => {
    const W = box.clientWidth, H = box.clientHeight, small = innerWidth < 768;
    const g = small ? 14 : 24, border = small ? 6 : 8;
    const tw = small ? 230 : Math.round(Math.min(500, Math.max(300, innerWidth * 0.26)));
    const th = Math.round(tw / 1.45);
    const pw = Math.round((th - border) * 474 / 1024 + border);   // a phone slot: 474 x 1024 screens, same height
    // the desktop, desktop, phone pattern moves one place on every row, so phones never stack in one column;
    // inside each row the gap between screens is always the same
    const kindOf = (k, r) => ((((k + r) % 3) + 3) % 3 === 2 ? "phone" : "desk");
    const rows = 2 * Math.ceil((H / 2 - th / 2) / (th + g)) + 3;
    const rowCols = (r) => {
      const w = (k) => (kindOf(k, r) === "phone" ? pw : tw);
      // slots from the centre outwards until they run past both edges, plus one spare each side
      const cols = [{ k: 0, x: W / 2 - w(0) / 2 }];
      for (let k = 1, x = W / 2 + w(0) / 2 + g; ; k++) { cols.push({ k, x, w: w(k) }); x += w(k) + g; if (x > W + g) { cols.push({ k: k + 1, x, w: w(k + 1) }); break; } }
      for (let k = -1, x = W / 2 - w(0) / 2 - g; ; k--) { x -= w(k); cols.unshift({ k, x, w: w(k) }); x -= g; if (x < -g) { x -= w(k - 1); cols.unshift({ k: k - 1, x, w: w(k - 1) }); break; } }
      cols.find((c) => c.k === 0).w = w(0);
      return cols;
    };
    box.replaceChildren();
    tiles = [];
    for (let r = 0; r < rows; r++) rowCols(r).forEach(({ k, x, w }, c, cols) => {
      const kind = kindOf(k, r);
      const t = document.createElement("a");
      t.className = "rp-tile" + (kind === "phone" ? " phone" : "");
      t.dataset.kind = kind;
      t.style.left = Math.round(x) + "px";
      t.style.top = Math.round(H / 2 + (r - (rows - 1) / 2) * (th + g) - th / 2) + "px";
      t.style.width = w + "px";
      t.style.height = th + "px";
      t.dataset.cx = x + w / 2; t.dataset.row = r;
      const f = document.createElement("span");
      f.className = "rp-frame";
      // screens already placed close by (this row and the two above) are not repeated here
      const avoid = new Set(tiles.filter((o) => r - o.dataset.row <= 2 && Math.abs(o.dataset.cx - (x + w / 2)) <= 2.2 * (tw + g)).map(shown));
      f.append(put(t, takeAvoiding(kind, avoid)));
      t.append(f);
      // screens that sit in the faded edge are decoration only
      const edge = r === 0 || c === 0 || r === rows - 1 || c === cols.length - 1;
      if (edge) { t.tabIndex = -1; t.setAttribute("aria-hidden", "true"); }
      box.append(t);
      tiles.push(t);
    });
  };
  build();
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 200); }).observe(box);

  const swap = (tile, item, fadeMs) => {
    const frame = tile.firstElementChild, old = frame.querySelector("img:last-of-type");
    const img = put(tile, item);
    if (!fadeMs) { frame.replaceChildren(img); return; }   // hidden at this moment: change straight away
    img.className = "rp-new";
    frame.append(img);
    // the new screen fades in over the old one, which stays solid underneath so the frame never looks washed out
    img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fadeMs, easing: "ease", fill: "forwards" })
      .finished.then(() => { img.className = ""; old?.remove(); });
  };

  // Ripples are local: each starts from one screen in view and only reaches its near neighbours,
  // so different parts of the grid refresh at different moments, never the whole wall at once.
  const REACH = 1.6;   // how far a ripple travels, in screens
  let last = null;
  const wave = () => {
    const b = box.getBoundingClientRect();
    // ripples start from screens in clear view: between the header and the headline, away from the faded sides
    const textTop = document.querySelector(".hero-in")?.getBoundingClientRect().top ?? b.bottom;
    const inView = tiles.filter((t) => { const r = t.getBoundingClientRect(); return r.left > b.left + b.width * .12 && r.right < b.right - b.width * .12 && r.top > b.top + 70 && r.bottom < textTop + r.height * .3; });
    const pick = inView.filter((t) => t !== last);
    const from = (pick.length ? pick : tiles)[Math.floor(Math.random() * (pick.length || tiles.length))];
    last = from;
    const r0 = from.getBoundingClientRect();
    const ox = r0.left + r0.width / 2, oy = r0.top + r0.height / 2, step = tiles.find((t) => t.dataset.kind === "desk").offsetWidth;   // distances in desktop screens
    const near = tiles.map((t) => { const r = t.getBoundingClientRect(); const dx = r.left + r.width / 2 - ox, dy = r.top + r.height / 2 - oy; return { t, dx, dy, d: Math.hypot(dx, dy) }; })
      .filter((x) => x.d / step <= REACH);
    const pos = tiles.map((t) => { const r = t.getBoundingClientRect(); return [t, r.left + r.width / 2, r.top + r.height / 2]; });
    const batch = deal(near.slice()).map(({ t }) => {
      const [, x, y] = pos.find((p) => p[0] === t);
      const avoid = new Set(pos.filter(([o, ox2, oy2]) => o !== t && Math.hypot(ox2 - x, oy2 - y) / step <= 2.5).map(([o]) => o.dataset.next || shown(o)));
      const it = takeAvoiding(t.dataset.kind, avoid, shown(t)); t.dataset.next = it[0]; return [t, it];
    });
    const pickFor = new Map(batch);
    if (still) { near.forEach((x) => { swap(x.t, pickFor.get(x.t), 900); delete x.t.dataset.next; }); return; }
    // a faint lime ring spreads from where the ripple starts, about as far as the ripple reaches
    const ring = document.createElement("i");
    ring.className = "rp-ring";
    ring.style.width = ring.style.height = step * (REACH * 2 + 1.2) + "px";
    ring.style.left = ox - b.left + "px"; ring.style.top = oy - b.top + "px";
    box.prepend(ring);
    ring.animate([{ transform: "translate(-50%,-50%) scale(0)", opacity: .8 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }],
      { duration: 2600, easing: "cubic-bezier(.2,.7,.3,1)" }).finished.then(() => ring.remove());
    // each screen sinks away and fades out completely, changes while it is hidden, then grows back in
    const DUR = 2200, HIDDEN = .45;   // the whole move, and the moment (share of it) when the screen is gone
    near.forEach(({ t, dx, dy, d }) => {
      const push = d ? 14 / d : 0;   // drawn a few pixels away from the ripple's start, as if pushed by it
      const delay = (d / step) * 280;
      const away = `translate(${dx * push}px, ${dy * push}px) scale(.82)`;
      t.animate([
        { opacity: 1, transform: "none", easing: "cubic-bezier(.4,0,.6,1)" },
        { opacity: 0, transform: away, offset: .38 },
        { opacity: 0, transform: away, offset: .52, easing: "cubic-bezier(.2,.7,.3,1)" },
        { opacity: 1, transform: "none" },
      ], { duration: DUR, delay });
      setTimeout(() => { swap(t, pickFor.get(t), 0); delete t.dataset.next; }, delay + DUR * HIDDEN);
    });
  };

  let onScreen = true;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(box);
  setInterval(() => { if (onScreen && !document.hidden) wave(); }, still ? 3000 : 2800);
})();
