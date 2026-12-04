// Book a call and Discuss your idea/workflow, after meyalab.com.
// Every "Book a call" link opens a scheduler modal (person panel, month, time slots, then a short form).
// Every contact.html?path=… link opens a brief popover anchored to the button (a bottom sheet on phones).
// Both still submit to thanks.html, and the links keep working without JavaScript.
// The scheduler is front-end only: the times shown are sample availability until a real calendar is connected.
(() => {
  const REASSURE = "A short conversation, no commitment. We'll tell you honestly whether we're the right fit.";
  const AREAS = ["Discovery and planning", "Workflow automation", "UX/UI improvement", "Custom apps", "AI integration", "Ongoing care"];
  const SLOTS = ["09:30", "10:00", "11:00", "13:30", "14:00", "15:30"]; // sample open times, Bangkok time
  const MARK = '<svg viewBox="0 -183 201 183" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M0 -59.78L123.04 -182.82L200.82 -105.04L111.78 -16L200.82 -16L200.82 0L59.78 0ZM22.63 -59.78L60.81 -97.97L115.97 -42.81L89.15 -16L66.41 -16Z"/></svg>';
  const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  const CH = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
  const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // bottom of the Start a project column: 5, the display showing our screens, by default; ?brief=1, 2, 3 or 4 still previews the older options
  try { const v = new URLSearchParams(location.search).get("brief"); document.documentElement.dataset.brief = /^[12345]$/.test(v || "") ? v : "5"; } catch {}
  let last = null; // the element that opened a panel, to return focus
  // only one panel at a time: opening a booking window closes the header's Services menu
  const closeMenu = () => window.mlMenu?.close();
  const lock = (on) => document.documentElement.classList.toggle("bk-lock", on);
  // on desktop both panels hang from the docked header, like the Services menu: measure where it ends
  // the header may have slid away (hide-on-scroll): bring it back, and anchor to where it lands, not where it is mid-slide
  const anchor = (wrap) => { const top = document.querySelector(".top"), bar = document.querySelector(".top .top-bar"); if (!bar) return;
    top.classList.remove("top-hidden"); const r = bar.getBoundingClientRect(), landed = bar.offsetTop + bar.offsetHeight;
    wrap.style.setProperty("--bk-top", Math.round(Math.max(landed, 0) + 6) + "px"); wrap.style.setProperty("--bk-left", Math.round(r.left) + "px");
    wrap.style.setProperty("--bk-right", Math.round(innerWidth - r.right) + "px"); wrap.style.setProperty("--bk-w", Math.round(r.width) + "px"); };

  /* ---------- scheduler ----------
     The studio works on Thailand time (Asia/Bangkok, UTC+7, no daylight saving). Open slots are set in Bangkok
     time on Bangkok weekdays; every slot is a fixed instant, shown in whatever time zone the visitor picks, so a
     slot can move to another hour or even another date in their zone. */
  const short = (n) => n.replace(/^.*\((.+)\)$/, "$1");   // the button shows "Bangkok" for "Thailand (Bangkok)"; the list keeps the full name
  const HOME = "Asia/Bangkok", BKK = 7; // hours ahead of UTC. The picker starts on the visitor's own zone.
  // a short list of major cities by region; the visitor's own zone is added when it isn't one of them
  const GROUPS = [
    ["Asia and Pacific", [["Asia/Bangkok", "Thailand (Bangkok)"], ["Asia/Yangon", "Yangon"], ["Asia/Ho_Chi_Minh", "Ho Chi Minh City"], ["Asia/Jakarta", "Jakarta"], ["Asia/Singapore", "Singapore"], ["Asia/Kuala_Lumpur", "Kuala Lumpur"], ["Asia/Manila", "Manila"], ["Asia/Hong_Kong", "Hong Kong"], ["Asia/Shanghai", "Shanghai"], ["Asia/Taipei", "Taipei"], ["Asia/Seoul", "Seoul"], ["Asia/Tokyo", "Tokyo"], ["Asia/Kolkata", "India (Kolkata)"], ["Australia/Perth", "Perth"], ["Australia/Sydney", "Sydney"], ["Pacific/Auckland", "Auckland"]]],
    ["Middle East and Africa", [["Asia/Dubai", "Dubai"], ["Asia/Riyadh", "Riyadh"], ["Africa/Cairo", "Cairo"], ["Africa/Lagos", "Lagos"], ["Africa/Johannesburg", "Johannesburg"]]],
    ["Europe", [["Europe/London", "London"], ["Europe/Paris", "Paris"], ["Europe/Berlin", "Berlin"], ["Europe/Istanbul", "Istanbul"], ["Europe/Moscow", "Moscow"]]],
    ["Americas", [["America/New_York", "New York"], ["America/Toronto", "Toronto"], ["America/Chicago", "Chicago"], ["America/Denver", "Denver"], ["America/Los_Angeles", "Los Angeles"], ["America/Mexico_City", "Mexico City"], ["America/Sao_Paulo", "São Paulo"]]],
  ];
  const NAMES = new Map(GROUPS.flatMap((g) => g[1]));
  const off = (z) => { try { return new Intl.DateTimeFormat("en-GB", { timeZone: z, timeZoneName: "shortOffset" }).formatToParts(Date.now()).find((p) => p.type === "timeZoneName").value.replace("-", "−"); } catch { return ""; } };
  const zLabel = (z) => NAMES.get(z) || z.split("/").pop().replace(/_/g, " ");
  const zOpt = (z) => `<button type="button" role="option" data-z="${z}" aria-selected="${z === MINE}"><span>${esc(zLabel(z))}</span><em>${esc(off(z))}</em></button>`;
  const MINE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || HOME; } catch { return HOME; } })(); // the visitor's own zone
  let sched, tz = MINE, h24 = false, byDay, keys, view, pick, pickI;
  const dkey = (t, z) => new Intl.DateTimeFormat("en-CA", { timeZone: z, year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
  const kDate = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
  const fmtT = (t, z = tz) => { const s = new Intl.DateTimeFormat(h24 ? "en-GB" : "en-US", { timeZone: z, hour: h24 ? "2-digit" : "numeric", minute: "2-digit", hour12: !h24 }).format(t); return h24 ? s : s.replace(/\s?([AP]M)$/i, (_, a) => a.toLowerCase()); };
  // the same moment in Bangkok, shown whenever the visitor picks another zone
  const bkkDay = (t, long) => new Date(t).toLocaleDateString("en-GB", long ? { weekday: "long", day: "numeric", month: "long", timeZone: HOME } : { weekday: "short", day: "numeric", timeZone: HOME });
  const bkk = (t, long) => tz === HOME ? "" : `${bkkDay(t, long)}, ${fmtT(t, HOME)} in Bangkok`;
  function slots() { // every open instant for the next six weeks, grouped by the date in the visitor's chosen zone
    const [y, m, d] = dkey(Date.now(), HOME).split("-").map(Number), out = [];
    for (let i = 1; i <= 42; i++) {
      const day = new Date(Date.UTC(y, m - 1, d + i)); if (day.getUTCDay() % 6 === 0) continue;
      for (const t of SLOTS) { const [hh, mm] = t.split(":").map(Number); out.push(Date.UTC(y, m - 1, d + i, hh - BKK, mm)); }
    }
    byDay = new Map(); for (const t of out) { const k = dkey(t, tz); (byDay.get(k) || byDay.set(k, []).get(k)).push(t); }
    keys = [...byDay.keys()].sort();
  }

  function buildSched() {
    sched = el(`<div class="bk-back" hidden><div class="bkm" role="dialog" aria-modal="true" aria-labelledby="bk-t">
      <aside class="bk-who"><div class="bk-id"><h2 id="bk-t">Book a call</h2><button class="bk-x br-close" type="button" aria-label="Close">${CH("M4 4l8 8M12 4l-8 8")}</button></div><p>${REASSURE}</p>
        <div class="bk-foot"><ul class="bk-meta"><li>${CH("M8 3.5v4.5l3 2M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z")}30 min</li><li><svg class="gm" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 5.2 4.2 2.5H10a1 1 0 0 1 1 1v2.3l3.2-2.5c.3-.2.8 0 .8.4v8.6c0 .4-.5.6-.8.4L11 10.2v2.3a1 1 0 0 1-1 1H2.5a1 1 0 0 1-1-1z" fill="#00ac47" stroke="none"/><path d="M1.5 5.2h2.7V2.5z" fill="#ea4335" stroke="none"/><path d="M1.5 5.2h2.7v5.6H1.5z" fill="#2684fc" stroke="none"/><path d="M1.5 10.8h2.7v2.7H2.5a1 1 0 0 1-1-1z" fill="#0066da" stroke="none"/><path d="M4.2 2.5H10a1 1 0 0 1 1 1v2.3H4.2z" fill="#ffba00" stroke="none"/><path d="M11 5.8 14.2 3.3c.3-.2.8 0 .8.4v8.6c0 .4-.5.6-.8.4L11 10.2z" fill="#00832d" stroke="none"/></svg>Google Meet</li>
          <li class="bk-tzrow">${CH("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12")}<div class="bk-tz"><button type="button" class="bk-tz-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Time zone"><span class="bk-tz-v"><span class="bk-tz-n">${esc(short(zLabel(MINE)))}</span><span class="bk-tz-o">${off(MINE) ? ` · ${esc(off(MINE))}` : ""}</span></span>${CH("M4 6l4 4 4-4")}</button><div class="bk-tz-list" role="listbox" aria-label="Time zone" hidden>${NAMES.has(MINE) ? "" : `<div class="bk-tz-g" role="group" aria-label="Your time zone"><small>Your time zone</small>${zOpt(MINE)}</div>`}${GROUPS.map(([g, list]) => `<div class="bk-tz-g" role="group" aria-label="${g}"><small>${g}</small>${list.map(([z]) => zOpt(z)).join("")}</div>`).join("")}</div></div></li></ul><p class="bk-pick" aria-live="polite"></p></div></aside>
      <div class="bk-step s1"><div class="bk-cal"><div class="bk-mh"><b></b><span><button type="button" class="pv" aria-label="Previous month">${CH("M10 4L6 8l4 4")}</button><button type="button" class="nx" aria-label="Next month">${CH("M6 4l4 4-4 4")}</button></span></div>
          <div class="bk-dw">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span>${d}</span>`).join("")}</div><div class="bk-days"></div></div>
        <div class="bk-times"><div class="bk-th"><b></b><span class="bk-fmt"><button type="button" data-f="12" class="on">12h</button><button type="button" data-f="24">24h</button></span></div><div class="bk-slots"></div></div></div>
      <form class="bk-step s2" action="thanks.html" method="get" inert>
        <div class="bk-s2top"><button type="button" class="bk-backbtn" aria-label="Back to the calendar">${CH("M13 8H3M7 4 3 8l4 4")}</button></div>
        <input type="hidden" name="when"><input type="hidden" name="start"><input type="hidden" name="tz">
        <div class="br-g br-two"><label class="br-f"><span class="bk-lab">Name</span><input name="name" autocomplete="name" required></label><label class="br-f"><span class="bk-lab">Email</span><input name="email" type="email" autocomplete="email" required></label></div>
        <div class="br-g"><label class="br-f"><span class="bk-lab">What’s in the way, or what would you like to build? <em>Optional</em></span><textarea name="what" rows="3"></textarea></label>
          <button class="bk-go" type="submit">Book a call</button></div></form>
    </div></div>`);
    document.body.append(sched);
    const q = (s) => sched.querySelector(s);
    sched.addEventListener("pointerdown", (e) => { if (e.target === sched) closeSched(); });
    q(".br-close").addEventListener("click", closeSched);
    const month = (d) => { glide(() => { view = [view[0], view[1] + d]; norm(); drawCal(); });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const ease = { duration: 380, easing: "cubic-bezier(.16, 1, .3, 1)" };
      q(".bk-days").animate([{ opacity: 0, transform: `translateX(${d * 20}px)` }, { opacity: 1, transform: "none" }], ease);
      q(".bk-mh b").animate([{ opacity: 0, transform: `translateX(${d * 10}px)` }, { opacity: 1, transform: "none" }], ease); };
    q(".pv").onclick = () => month(-1);
    q(".nx").onclick = () => month(1);
    sched.querySelectorAll(".bk-fmt button").forEach((b) => b.onclick = () => { h24 = b.dataset.f === "24"; sched.querySelectorAll(".bk-fmt button").forEach((x) => x.classList.toggle("on", x === b)); drawSlots(); });
    // time zone menu: a custom list that opens above its row (native selects can't be styled)
    const tzBox = q(".bk-tz"), tzBtn = q(".bk-tz-btn"), tzList = q(".bk-tz-list");
    const tzOpen = (on) => { tzList.hidden = !on; tzBtn.setAttribute("aria-expanded", String(on)); tzBox.classList.toggle("open", on);
      if (on) { const sel = tzList.querySelector('[aria-selected="true"]'); if (sel) tzList.scrollTop = sel.offsetTop - (tzList.clientHeight - sel.offsetHeight) / 2; (sel || tzList.querySelector("[role=option]")).focus({ preventScroll: true }); } };
    tzBtn.onclick = () => tzOpen(tzList.hidden);
    sched.addEventListener("pointerdown", (e) => { if (!tzList.hidden && !tzBox.contains(e.target)) tzOpen(false); });
    tzList.addEventListener("keydown", (e) => {
      const opts = [...tzList.querySelectorAll("[role=option]")], i = opts.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); opts[Math.max(0, Math.min(opts.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus(); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); tzOpen(false); tzBtn.focus(); }
    });
    tzList.querySelectorAll("[role=option]").forEach((o) => o.onclick = () => {
      tzList.querySelectorAll("[role=option]").forEach((x) => x.setAttribute("aria-selected", String(x === o)));
      q(".bk-tz-n").textContent = short(o.querySelector("span").textContent); q(".bk-tz-o").textContent = o.querySelector("em").textContent ? " · " + o.querySelector("em").textContent : "";
      tzOpen(false); tzBtn.focus(); setTz(o.dataset.z);
    });
    const setTz = (z) => { tz = z; const keep = pick && byDay.get(pick)?.[0]; slots(); pick = keep ? dkey(keep, tz) : keys[0]; if (!byDay.has(pick)) pick = keys[0]; viewTo(pick); drawCal(); drawSlots(); if (sched.querySelector(".bkm").classList.contains("is2")) step(1); };
    q(".bk-backbtn").onclick = () => step(1);
  }
  const norm = () => { if (view[1] < 0) view = [view[0] - 1, 11]; if (view[1] > 11) view = [view[0] + 1, 0]; };
  const viewTo = (k) => { const [y, m] = k.split("-").map(Number); view = [y, m - 1]; };
  function drawCal() {
    const q = (s) => sched.querySelector(s), [y, m] = view;
    q(".bk-mh b").innerHTML = new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" }) + ` <span>${y}</span>`;
    const first = new Date(Date.UTC(y, m, 1)).getUTCDay(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), today = dkey(Date.now(), tz);
    let h = "<span></span>".repeat(first);
    for (let i = 1; i <= n; i++) {
      const k = `${y}-${String(m + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`, ok = byDay.has(k);
      h += `<button type="button" data-k="${k}"${ok ? "" : " disabled"} class="${ok ? "ok" : ""}${k === pick ? " on" : ""}${k === today ? " td" : ""}">${i}</button>`;
    }
    h += "<span></span>".repeat((7 - (first + n) % 7) % 7); // finish the last week only; the window follows the month's height
    q(".bk-days").innerHTML = h;
    const vk = `${y}-${String(m + 1).padStart(2, "0")}`;
    q(".pv").disabled = !keys.some((k) => k < vk); q(".nx").disabled = !keys.some((k) => k > vk + "-99");
    sched.querySelectorAll(".bk-days .ok").forEach((b) => b.onclick = () => { pick = b.dataset.k; drawCal(); drawSlots(true); });
  }
  function drawSlots(fresh) {
    const q = (s) => sched.querySelector(s), d = pick && kDate(pick);
    q(".bk-th b").innerHTML = d ? d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }) + ` <span>${d.getUTCDate()}</span>` : "";
    const list = (pick && byDay.get(pick)) || [];
    q(".bk-slots").classList.toggle("fresh", !!fresh); q(".bk-slots").innerHTML = list.map((t) => `<button type="button" data-t="${t}">${fmtT(t)}</button>`).join("");
    sched.querySelectorAll(".bk-slots button").forEach((b, i) => { b.style.setProperty("--i", i); b.onclick = () => { pickI = +b.dataset.t; step(2); }; });
  }
  function step(n) {
    const s2 = n === 2, q = (s) => sched.querySelector(s);
    q(".s1").inert = s2; q(".s2").inert = !s2;
    const p = q(".bk-pick");
    if (s2) {
      const label = new Date(pickI).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: tz }) + ", " + fmtT(pickI);
      const part = (o) => new Date(pickI).toLocaleDateString("en-GB", { ...o, timeZone: tz });
      // a small calendar page (month over day) beside the weekday and time, so it reads as the booking, not a field
      // a calendar tile (month, day, weekday) beside the time and its length
      p.innerHTML = `<span class="pg" aria-hidden="true"><i>${esc(part({ month: "short" }))}</i><b>${esc(part({ day: "numeric" }))}</b><em>${esc(part({ weekday: "short" }))}</em></span>`
        + `<span class="pt"><b>${esc(fmtT(pickI))} · 30 min</b><small>${esc(part({ weekday: "long", day: "numeric", month: "long" }))}, ${esc(off(tz))}</small><small>Google Meet</small></span>`;
      q('[name="when"]').value = label + " (" + zLabel(tz) + ")" + (tz === HOME ? "" : "; " + bkk(pickI, true)); q('[name="start"]').value = new Date(pickI).toISOString(); q('[name="tz"]').value = tz;
      setTimeout(() => q('[name="name"]').focus({ preventScroll: true }), 260);
    }
    const bx = sched.querySelector(".bkm"); bx.classList.add("stepping"); clearTimeout(bx._st); bx._st = setTimeout(() => bx.classList.remove("stepping"), 450);
    glide(() => bx.classList.toggle("is2", s2));
  }
  // change the content, then let the window glide from its old height to its new one
  function glide(mutate) {
    const box = sched.querySelector(".bkm"), from = box.offsetHeight, open = !sched.hidden && sched.classList.contains("in");
    mutate();
    if (!open || matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 768) return;
    box.getAnimations().forEach((an) => an.cancel());
    box.style.height = "auto"; const to = box.offsetHeight; box.style.height = "";
    if (Math.abs(to - from) < 2) return;
    box.style.overflow = "hidden"; // no scrollbar flashing in while the height moves
    box.animate([{ height: from + "px" }, { height: to + "px" }], { duration: 400, easing: "cubic-bezier(.16, 1, .3, 1)" }).finished.then(() => { box.style.overflow = ""; }, () => { box.style.overflow = ""; });
  }
  function openSched(from, quiet) {
    if (!sched) buildSched();
    if (!quiet) closeMenu();
    clearTimeout(sched._t);
    last = from; slots(); pick = keys[0]; viewTo(pick);
    drawCal(); drawSlots(); step(1); sched.querySelector(".bkm").classList.remove("stepping");
    lock(true); anchor(sched); sched.hidden = false;
    if (quiet) { sched.classList.add("in"); return; }
    void sched.offsetHeight; requestAnimationFrame(() => { sched.classList.add("in"); sched.querySelector(".bk-days .on")?.focus({ preventScroll: true }); });
  }
  function closeSched() { if (!sched || sched.hidden) return; sched.classList.remove("in"); lock(false); clearTimeout(sched._t); sched._t = setTimeout(() => (sched.hidden = true), 200); last?.focus?.({ preventScroll: true }); }

  /* ---------- brief popover ---------- */
  let brief;
  function buildBrief() {
    brief = el(`<div class="br-wrap" hidden><form class="br" role="dialog" aria-modal="true" aria-labelledby="br-t" action="thanks.html" method="get">
      <div class="br-box br-id"><div class="bk-id"><h2 id="br-t">Start a project</h2><button class="bk-x br-close" type="button" aria-label="Close">${CH("M4 4l8 8M12 4l-8 8")}</button></div><p class="br-sub">We’ll email you back within a minute during business hours.</p>
        <div class="br-foot">
          <div class="bv bv1"><span class="bv-h">What happens next</span><ol class="br-steps"><li><b>1</b>First conversation</li><li><b>2</b>Understand</li><li><b>3</b>Define</li></ol></div>
          <ul class="bv bv2 bk-meta"><li>${CH("M2.5 4h11v8.5h-11zM2.5 4.5 8 9l5.5-4.5")}Reply by email</li><li>${CH("M8 3.5v4.5l3 2M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z")}Business hours</li><li>${CH("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12")}Thailand (Bangkok) · ${esc(off(HOME))}</li></ul>
          <div class="bv bv4" aria-hidden="true"><div class="rp"><div class="rp-top"><span class="rp-av">${MARK}</span><b>muchless</b><small>1 min</small></div><b class="rp-sub">Re: Your project brief</b><i></i><i></i><i class="s"></i></div><div class="rp-tag"><span></span>Replied by email</div></div>
          <div class="bv bv5"><div class="br-dev" aria-hidden="true"><div class="br-desk"><div class="br-scr"><img src="img/hero/01-orders.jpg" alt="" loading="lazy" style="--i:0"><img src="img/hero/05-team-projects.jpg" alt="" loading="lazy" style="--i:1"><img src="img/hero/08-frame-6.jpg" alt="" loading="lazy" style="--i:2"><img src="img/hero/10-brand-portal.jpg" alt="" loading="lazy" style="--i:3"></div></div><div class="br-ph"><div class="br-ph-scr"><img src="img/hero/02-order-detail.jpg" alt="" loading="lazy" style="--i:0"><img src="img/hero/06-client-mood.jpg" alt="" loading="lazy" style="--i:1"><img src="img/hero/09-client-avoid-2.jpg" alt="" loading="lazy" style="--i:2"><img src="img/hero/11-brand-portal-phone.jpg" alt="" loading="lazy" style="--i:3"></div></div></div></div>
          <div class="bv bv3"><span class="bv-h">Prefer to talk?</span><a class="br-alt" href="contact.html">Book a call</a><a class="br-mail" href="mailto:hello@muchless.example">hello@muchless.example</a></div>
        </div></div>
      <div class="br-box br-form">
        <div class="br-g br-two"><label class="br-f"><span class="bk-lab">Name</span><input name="name" autocomplete="name" required></label><label class="br-f"><span class="bk-lab">Email</span><input name="email" type="email" autocomplete="email" required></label></div>
        <div class="br-g"><span class="bk-lab">What do you need? <em>Optional</em></span>
          <div class="bk-chips multi">${AREAS.map((a) => `<label><input type="checkbox" name="area" value="${a}"><span>${a}</span></label>`).join("")}</div></div>
        <div class="br-g"><label class="br-f"><span class="bk-lab">Budget <em>Optional</em></span><input name="budget" placeholder="A rough figure is fine"></label></div>
        <div class="br-g"><label class="br-f"><span class="bk-lab">What’s in the way, or what would you like to build?</span><textarea name="what" rows="3" required></textarea></label>
          <button class="bk-go" type="submit">Send brief</button></div></div></form></div>`);
    document.body.append(brief);
    brief.addEventListener("pointerdown", (e) => { if (e.target === brief) closeBrief(); });
    brief.querySelector(".br-close").addEventListener("click", closeBrief);
  }
  function openBrief(from, path, quiet) {
    if (!brief) buildBrief();
    if (!quiet) closeMenu();
    clearTimeout(brief._t);
    last = from;
    const phone = innerWidth < 768;
    lock(true); anchor(brief); brief.hidden = false; brief.classList.toggle("sheet", phone); // centred window on desktop, bottom sheet on phones
    if (quiet) { brief.classList.add("in"); return; }
    void brief.offsetHeight; requestAnimationFrame(() => { brief.classList.add("in"); brief.querySelector('[name="name"]').focus({ preventScroll: true }); });
  }
  function closeBrief() { if (!brief || brief.hidden) return; brief.classList.remove("in"); lock(false); clearTimeout(brief._t); brief._t = setTimeout(() => (brief.hidden = true), 180); last?.focus?.({ preventScroll: true }); }


  /* ---------- switching between header panels (Services, Book a call, Start a project) ----------
     One sheet reshaping: both panels share the dock's top edge and width, so GSAP moves the bottom edge
     from the old height to the new one while the upper panel cross-fades and the new content settles in. */
  let swapping = false;
  const GSAP = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
  if (!window.gsap && innerWidth >= 768) { const sc = document.createElement("script"); sc.src = GSAP; sc.async = true; document.head.append(sc); }
  const topBar = document.querySelector(".top");
  const openKind = () => window.mlMenu?.which() ? window.mlMenu.which()
    : sched && !sched.hidden && sched.classList.contains("in") ? "sched"
    : brief && !brief.hidden && brief.classList.contains("in") ? "brief" : null;
  const isMenu = (k) => k === "svc" || k === "co";
  const panel = (k) => isMenu(k) ? window.mlMenu?.panel(k) : k === "sched" ? sched?.querySelector(".bkm") : brief?.querySelector(".br");
  const wrapOf = (k) => k === "sched" ? sched : k === "brief" ? brief : null;
  const svcLink = topBar && topBar.querySelector('.top-links a[href$="services.html"]'), coLink = topBar && topBar.querySelector(".top-links a[data-company]");
  function showNow(k, from, path) {   // reveal a panel at once (CSS transitions are off during a swap)
    if (isMenu(k)) window.mlMenu?.open(k);
    else if (k === "sched") openSched(from, true); else openBrief(from, path, true);
  }
  function hideNow(k) {
    if (isMenu(k)) { if (window.mlMenu?.which() === k) window.mlMenu.close(); return; }
    const w = wrapOf(k); if (!w) return; clearTimeout(w._t); w.classList.remove("in"); w.hidden = true;
  }
  function swapTo(k, from, path) {
    const was = openKind(), g = window.gsap;
    if (!was || was === k) return false;
    if (!g || innerWidth < 768 || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const a = panel(was), oldH = a.getBoundingClientRect().height;
    swapping = true; document.documentElement.classList.add("bk-swap");
    showNow(k, from, path);
    const b = panel(k), newH = b.getBoundingClientRect().height;
    if (isMenu(k)) lock(false); else lock(true);
    // the Services menu sits above the booking panels; whichever panel is on top does the fading
    const bTop = isMenu(k);
    const wa = wrapOf(was), wb = wrapOf(k);
    if (!bTop && wa) wa.style.zIndex = 10;
    const radius = (el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12;
    const ra = radius(a), rb = radius(b), v = { h: oldH };
    const clip = () => { a.style.clipPath = `inset(0 0 ${Math.max(0, oldH - v.h)}px 0 round ${ra}px)`; b.style.clipPath = `inset(0 0 ${Math.max(0, newH - v.h)}px 0 round ${rb}px)`; };
    clip();
    const kids = [...b.children].filter((c) => !c.matches(".bk-step.s2, .bk-step.s1") || getComputedStyle(c).display !== "none");
    const tl = g.timeline({ defaults: { ease: "power3.inOut" }, onComplete: () => {
      hideNow(was);
      [a, b].forEach((el) => { el.style.clipPath = ""; el.style.opacity = ""; });
      kids.forEach((c) => { c.style.opacity = ""; c.style.transform = ""; });
      if (wa) wa.style.zIndex = "";
      document.documentElement.classList.remove("bk-swap"); swapping = false;
      if (k === "brief") brief.querySelector('[name="name"]').focus({ preventScroll: true });
    } });
    tl.to(v, { h: newH, duration: .42, ease: "power2.inOut", onUpdate: clip }, 0);
    if (bTop) tl.fromTo(b, { opacity: 0 }, { opacity: 1, duration: .32, ease: "power2.out" }, 0);
    else tl.to(a, { opacity: 0, duration: .3, ease: "power2.out" }, 0);
    tl.fromTo(kids, { opacity: 0 }, { opacity: 1, duration: .3, ease: "power1.out", stagger: .03 }, .1);
    return true;
  }
  // Services and Company links: switch from an open booking panel (or the other menu) to this menu as one movement
  [["svc", svcLink], ["co", coLink]].forEach(([k, l]) => l?.addEventListener("click", (e) => {
    const was = openKind();
    if (was && was !== k && !(isMenu(was) && isMenu(k)) && swapTo(k)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true));

  /* ---------- wiring ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href") || "";
    if (/(^|\/)contact\.html$/.test(href) && /book a call/i.test(a.textContent)) { e.preventDefault(); if (swapTo("sched", a)) return; closeBrief(); if (sched && !sched.hidden && a.closest(".top")) closeSched(); else openSched(a); return; }
    const m = href.match(/(^|\/)contact\.html\?path=(workflow|idea)/);
    if (m) { e.preventDefault(); if (swapTo("brief", a, m[2])) return; closeSched(); if (brief && !brief.hidden && a.closest(".top")) closeBrief(); else openBrief(a, m[2]); }
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSched(); closeBrief(); } });
  // only one panel at a time: opening the Services menu closes a booking panel
  const topEl = document.querySelector(".top");
  if (topEl) new MutationObserver(() => { if (!swapping && topEl.classList.contains("menu-open")) { closeSched(); closeBrief(); } }).observe(topEl, { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", () => { if (sched && !sched.hidden) anchor(sched); if (brief && !brief.hidden) anchor(brief); });
})();
