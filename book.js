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
  const paths = (sel) => `<div class="bk-chips" role="radiogroup" aria-label="What would you like to discuss?">
      <label><input type="radio" name="path" value="workflow"${sel === "workflow" ? " checked" : ""}><span>Your workflow</span></label>
      <label><input type="radio" name="path" value="idea"${sel === "idea" ? " checked" : ""}><span>Your idea</span></label></div>`;

  let last = null; // the element that opened a panel, to return focus
  // only one panel at a time: opening a booking window closes the header's Services menu
  const closeMenu = () => { const t = document.querySelector(".top.menu-open"); if (!t) return; t.classList.remove("menu-open"); t.querySelector("[data-menu]")?.setAttribute("aria-expanded", "false"); };
  const lock = (on) => document.documentElement.classList.toggle("bk-lock", on);

  /* ---------- scheduler ----------
     The studio works on Thailand time (Asia/Bangkok, UTC+7, no daylight saving). Open slots are set in Bangkok
     time on Bangkok weekdays; every slot is a fixed instant, shown in whatever time zone the visitor picks, so a
     slot can move to another hour or even another date in their zone. */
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
  const zOpt = (z) => `<option value="${z}"${z === MINE ? " selected" : ""}>${esc(zLabel(z))}${off(z) ? ` · ${off(z)}` : ""}</option>`;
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
      <aside class="bk-who"><div class="bk-id"><span class="bk-av">${MARK}</span><h2 id="bk-t">Book a call</h2></div><p>${REASSURE}</p>
        <ul class="bk-meta"><li>${CH("M8 3.5v4.5l3 2M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0z")}30 min</li><li><svg class="gm" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 5.2 4.2 2.5H10a1 1 0 0 1 1 1v2.3l3.2-2.5c.3-.2.8 0 .8.4v8.6c0 .4-.5.6-.8.4L11 10.2v2.3a1 1 0 0 1-1 1H2.5a1 1 0 0 1-1-1z" fill="#00ac47" stroke="none"/><path d="M1.5 5.2h2.7V2.5z" fill="#ea4335" stroke="none"/><path d="M1.5 5.2h2.7v5.6H1.5z" fill="#2684fc" stroke="none"/><path d="M1.5 10.8h2.7v2.7H2.5a1 1 0 0 1-1-1z" fill="#0066da" stroke="none"/><path d="M4.2 2.5H10a1 1 0 0 1 1 1v2.3H4.2z" fill="#ffba00" stroke="none"/><path d="M11 5.8 14.2 3.3c.3-.2.8 0 .8.4v8.6c0 .4-.5.6-.8.4L11 10.2z" fill="#00832d" stroke="none"/></svg>Google Meet</li>
          <li class="bk-tzrow">${CH("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12")}<label class="bk-tz"><span class="sr-only">Time zone</span><select>${NAMES.has(MINE) ? "" : `<optgroup label="Your time zone">${zOpt(MINE)}</optgroup>`}${GROUPS.map(([g, list]) => `<optgroup label="${g}">${list.map(([z]) => zOpt(z)).join("")}</optgroup>`).join("")}</select>${CH("M4 6l4 4 4-4")}</label></li></ul>
        <p class="bk-pick" hidden></p></aside>
      <div class="bk-step s1"><div class="bk-cal"><div class="bk-mh"><b></b><span><button type="button" class="pv" aria-label="Previous month">${CH("M10 4L6 8l4 4")}</button><button type="button" class="nx" aria-label="Next month">${CH("M6 4l4 4-4 4")}</button></span></div>
          <div class="bk-dw">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span>${d}</span>`).join("")}</div><div class="bk-days"></div></div>
        <div class="bk-times"><div class="bk-th"><b></b><span class="bk-fmt"><button type="button" data-f="12" class="on">12h</button><button type="button" data-f="24">24h</button></span></div><div class="bk-slots"></div></div></div>
      <form class="bk-step s2" action="thanks.html" method="get" hidden>
        <button type="button" class="bk-backbtn">Back</button>
        <input type="hidden" name="when"><input type="hidden" name="start"><input type="hidden" name="tz">
        <div class="bk-row"><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label></div>
        <span class="bk-lab">What would you like to discuss?</span>${paths("workflow")}
        <label>What’s in the way, or what would you like to build?<textarea name="what" rows="3"></textarea></label>
        <button class="bk-go" type="submit">Book a call</button></form>
    </div></div>`);
    document.body.append(sched);
    const q = (s) => sched.querySelector(s);
    sched.addEventListener("pointerdown", (e) => { if (e.target === sched) closeSched(); });
    q(".pv").onclick = () => { view = [view[0], view[1] - 1]; norm(); drawCal(); };
    q(".nx").onclick = () => { view = [view[0], view[1] + 1]; norm(); drawCal(); };
    sched.querySelectorAll(".bk-fmt button").forEach((b) => b.onclick = () => { h24 = b.dataset.f === "24"; sched.querySelectorAll(".bk-fmt button").forEach((x) => x.classList.toggle("on", x === b)); drawSlots(); });
    q(".bk-tz select").onchange = (e) => { tz = e.target.value; const keep = pick && byDay.get(pick)?.[0]; slots(); pick = keep ? dkey(keep, tz) : keys[0]; if (!byDay.has(pick)) pick = keys[0]; viewTo(pick); drawCal(); drawSlots(); if (!q(".s2").hidden) step(1); };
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
    h += "<span></span>".repeat(42 - first - n); // always six rows, so switching months never resizes the window
    q(".bk-days").innerHTML = h;
    const vk = `${y}-${String(m + 1).padStart(2, "0")}`;
    q(".pv").disabled = !keys.some((k) => k < vk); q(".nx").disabled = !keys.some((k) => k > vk + "-99");
    sched.querySelectorAll(".bk-days .ok").forEach((b) => b.onclick = () => { pick = b.dataset.k; drawCal(); drawSlots(); });
  }
  function drawSlots() {
    const q = (s) => sched.querySelector(s), d = pick && kDate(pick);
    q(".bk-th b").innerHTML = d ? d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }) + ` <span>${d.getUTCDate()}</span>` : "";
    const list = (pick && byDay.get(pick)) || [];
    q(".bk-slots").innerHTML = list.map((t) => `<button type="button" data-t="${t}">${fmtT(t)}</button>`).join("");
    sched.querySelectorAll(".bk-slots button").forEach((b, i) => { b.style.setProperty("--i", i); b.onclick = () => { pickI = +b.dataset.t; step(2); }; });
  }
  function step(n) {
    const s2 = n === 2, q = (s) => sched.querySelector(s);
    q(".s1").hidden = s2; q(".s2").hidden = !s2;
    const p = q(".bk-pick");
    p.hidden = !s2;
    if (s2) {
      const label = new Date(pickI).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: tz }) + ", " + fmtT(pickI);
      p.innerHTML = CH("M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3") + `<span>${esc(label)}${tz === HOME ? "" : `<small>${esc(bkk(pickI, true))}</small>`}</span>`;
      q('[name="when"]').value = label + " (" + zLabel(tz) + ")" + (tz === HOME ? "" : "; " + bkk(pickI, true)); q('[name="start"]').value = new Date(pickI).toISOString(); q('[name="tz"]').value = tz;
      q('[name="name"]').focus();
    }
    sched.querySelector(".bkm").classList.toggle("is2", s2);
  }
  function openSched(from) {
    if (!sched) buildSched();
    closeMenu();
    last = from; slots(); pick = keys[0]; viewTo(pick);
    drawCal(); drawSlots(); step(1);
    sched.hidden = false; lock(true);
    requestAnimationFrame(() => { sched.classList.add("in"); sched.querySelector(".bk-days .on")?.focus({ preventScroll: true }); });
  }
  function closeSched() { if (!sched || sched.hidden) return; sched.classList.remove("in"); lock(false); setTimeout(() => (sched.hidden = true), 200); last?.focus?.({ preventScroll: true }); }

  /* ---------- brief popover ---------- */
  let brief;
  function buildBrief() {
    brief = el(`<div class="br-wrap" hidden><form class="br" role="dialog" aria-modal="true" aria-labelledby="br-t" action="thanks.html" method="get">
      <div class="br-hd"><h2 id="br-t">What would you like to discuss?</h2><button class="bk-x" type="button" aria-label="Close">${X}</button></div>
      <p class="br-sub">${REASSURE}</p>
      <div class="bk-row"><input name="name" placeholder="Name" aria-label="Name" autocomplete="name" required><input name="email" type="email" placeholder="Email" aria-label="Email" autocomplete="email" required></div>
      <span class="bk-lab">Where to start</span>${paths("idea")}
      <span class="bk-lab">Which areas? <em>Optional</em></span>
      <div class="bk-chips multi">${AREAS.map((a) => `<label><input type="checkbox" name="area" value="${a}"><span>${a}</span></label>`).join("")}</div>
      <textarea name="what" rows="3" placeholder="What’s in the way, or what would you like to build?" aria-label="What’s in the way, or what would you like to build?" required></textarea>
      <button class="bk-go" type="submit">Send</button></form></div>`);
    document.body.append(brief);
    brief.querySelector(".bk-x").onclick = closeBrief;
    brief.addEventListener("pointerdown", (e) => { if (e.target === brief) closeBrief(); });
  }
  function openBrief(from, path) {
    if (!brief) buildBrief();
    closeMenu();
    last = from;
    brief.querySelector(`[name="path"][value="${path}"]`).checked = true;
    const f = brief.querySelector(".br"), phone = innerWidth < 768;
    brief.hidden = false; brief.classList.toggle("sheet", phone); lock(phone);
    if (!phone) {
      const r = from.getBoundingClientRect(), w = f.offsetWidth, h = f.offsetHeight;
      let x = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), innerWidth - w - 16);
      let y = r.bottom + 10; if (y + h > innerHeight - 16) y = Math.max(16, r.top - h - 10);
      if (y + h > innerHeight - 16) y = Math.max(16, (innerHeight - h) / 2);
      f.style.left = x + "px"; f.style.top = y + "px";
      f.style.transformOrigin = `${r.left + r.width / 2 - x}px ${y > r.top ? 0 : h}px`;
    } else { f.style.left = f.style.top = ""; }
    requestAnimationFrame(() => { brief.classList.add("in"); brief.querySelector('[name="name"]').focus({ preventScroll: true }); });
  }
  function closeBrief() { if (!brief || brief.hidden) return; brief.classList.remove("in"); lock(false); setTimeout(() => (brief.hidden = true), 180); last?.focus?.({ preventScroll: true }); }

  /* ---------- wiring ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href") || "";
    if (/(^|\/)contact\.html$/.test(href) && /book a call/i.test(a.textContent)) { e.preventDefault(); closeBrief(); openSched(a); return; }
    const m = href.match(/(^|\/)contact\.html\?path=(workflow|idea)/);
    if (m) { e.preventDefault(); closeSched(); openBrief(a, m[2]); }
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSched(); closeBrief(); } });
  addEventListener("resize", () => { if (brief && !brief.hidden && !brief.classList.contains("sheet")) closeBrief(); });
})();
