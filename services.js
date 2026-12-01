// Services pages: the index previews each area's screen beside the list, and section headings light up with the
// site's lime sweep as they scroll into view (as on the homepage).
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Index preview: one motion scene per area fills the frame. Clicking a tab plays that area's scene (cross-fading from
  // the last) and points the Explore button at its page. With no pointer on the frame it steps through the areas,
  // a lime line filling under the current tab as it waits.
  var box = document.querySelector(".svx-explore");
  if (box) {
    var rows = [].slice.call(box.querySelectorAll(".svx-row"));
    var vids = [].slice.call(box.querySelectorAll(".svx-vids .mo"));
    var cur = -1, timer = 0, hover = false, seen = false, STEP = 7000;
    var show = function (k) {
      if (k === cur) return;
      cur = k;
      rows.forEach(function (r) { r.classList.toggle("on", +r.dataset.k === k); });
      vids.forEach(function (v) {
        var on = +v.dataset.k === k;
        v.classList.toggle("on", on);
        var clip = v.querySelector("video");
        if (on) {
          v.classList.remove("play"); void v.offsetWidth; v.classList.add("play");   // restart the scene's sequence
          if (clip) { if (clip.preload === "none") clip.preload = "auto"; clip.currentTime = 0; if (!still) { var pr = clip.play(); if (pr && pr.catch) pr.catch(function () {}); } }
        } else { v.classList.remove("play"); if (clip) clip.pause(); }
      });
      var r = rows.filter(function (x) { return +x.dataset.k === k; })[0];
      var a = box.querySelector(".svx-go-btn"); a.href = r.dataset.page; a.textContent = "Explore " + r.dataset.name; a.setAttribute("aria-label", "Explore " + r.dataset.name);
      // on small screens the tab row scrolls sideways: keep the current tab in view
      var row = r.closest(".svx-panel-grid");
      if (row && row.scrollWidth > row.clientWidth + 2) row.scrollTo({ left: r.parentNode.offsetLeft - (row.clientWidth - r.parentNode.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
    };
    var order = rows.map(function (r) { return +r.dataset.k; });
    var auto = function () {
      clearTimeout(timer);
      if (still || hover || !seen) return;
      box.classList.remove("run"); void box.offsetWidth; box.classList.add("run");
      timer = setTimeout(function () { show(order[(order.indexOf(cur) + 1) % order.length]); auto(); }, STEP);
    };
    show(order[0]);
    rows.forEach(function (r) {
      r.addEventListener("click", function (e) { e.preventDefault(); show(+r.dataset.k); auto(); });   // only a click picks the area
    });
    // hovering the frame or the tabs doesn't hold the timer; only leaving the screen does
    // over the clip the cursor becomes the Explore button: it follows the pointer, and a click anywhere on the clip
    // opens the current area's page
    var stageEl = box.querySelector(".svx-preview"), goBtn = box.querySelector(".svx-go-btn");
    if (stageEl && goBtn && matchMedia("(hover: hover) and (min-width: 1024px)").matches) {
      var follow = function (e) {
        var b = box.getBoundingClientRect();
        goBtn.style.left = (e.clientX - b.left) + "px"; goBtn.style.top = (e.clientY - b.top) + "px";
      };
      stageEl.addEventListener("pointerenter", function (e) { follow(e); box.classList.add("cursor"); });
      stageEl.addEventListener("pointermove", follow);
      stageEl.addEventListener("pointerleave", function () { box.classList.remove("cursor"); });
      stageEl.addEventListener("click", function () { location.href = goBtn.href; });
    }
    new IntersectionObserver(function (e) {
      seen = e[0].isIntersecting;
      var v = vids[cur];
      box.classList.toggle("live", seen);   // ambient loops only run while the frame is on screen
      if (seen) { box.classList.add("in"); auto(); }
      else { clearTimeout(timer); box.classList.remove("run"); }
    }, { threshold: 0.3 }).observe(box);
  }

  // service pages: the frame's clip plays only while it is on screen (and never with reduced motion)
  [].forEach.call(document.querySelectorAll(".svx-frame video"), function (v) {
    if (still) return;
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, { threshold: 0.2 }).observe(v);
  });

  // "What it covers" on service pages, after Bricx: clicking a part shows its pane. Under the tabs runs the site's
  // timer bar: the current part's segment fills with lime, then the next part follows (while on screen, until a click).
  [].forEach.call(document.querySelectorAll(".svx-inc"), function (sec) {
    var tabs = [].slice.call(sec.querySelectorAll(".svx-inc-tab")), panes = [].slice.call(sec.querySelectorAll(".svx-inc-pane"));
    var cur = 0, t = 0, seen = false, touched = false, STEP = 4500;
    var show = function (k) {
      cur = k;
      tabs.forEach(function (b, i) { b.classList.toggle("on", i === k); b.setAttribute("aria-selected", i === k ? "true" : "false"); });
      panes.forEach(function (p, i) { p.classList.toggle("on", i === k); });
    };
    var step = function () {
      clearTimeout(t);
      if (still || touched || !seen) { sec.classList.remove("run"); return; }
      sec.classList.remove("run"); void sec.offsetWidth; sec.classList.add("run");
      t = setTimeout(function () { show((cur + 1) % tabs.length); step(); }, STEP);
    };
    tabs.forEach(function (b, i) { b.addEventListener("click", function () { touched = true; clearTimeout(t); sec.classList.remove("run"); show(i); }); });
    // the bar can be dragged: press anywhere along it and slide to scrub through the parts
    var bar = sec.querySelector(".svx-inc-tabs"), dragging = false;
    var pick = function (x) {
      for (var i = 0; i < tabs.length; i++) { var r = tabs[i].getBoundingClientRect(); if (x >= r.left && x <= r.right) { if (i !== cur) show(i); return; } }
    };
    bar.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      dragging = true; touched = true; clearTimeout(t); sec.classList.remove("run"); sec.classList.add("drag");
      bar.setPointerCapture(e.pointerId); pick(e.clientX);
    });
    bar.addEventListener("pointermove", function (e) { if (dragging) pick(e.clientX); });
    var end = function () { dragging = false; sec.classList.remove("drag"); };
    bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end);
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; step(); }, { threshold: .4 }).observe(sec);
  });

  // the six steps: the centre line fills as the list scrolls past the middle of the screen
  [].forEach.call(document.querySelectorAll(".svx-steps"), function (ol) {
    var dot = document.createElement("i"); dot.className = "svx-dot"; dot.setAttribute("aria-hidden", "true"); ol.appendChild(dot);   // one dot rides the line
    var tick = false, paint = function () {
      tick = false;
      var r = ol.getBoundingClientRect(), mid = innerHeight * .6;
      ol.style.setProperty("--p", Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3));
    };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint); paint();
  });

  // other service areas: each card's clip plays while it is in view
  var hoverable = matchMedia("(hover: hover)").matches;
  [].forEach.call(document.querySelectorAll(".svx-card-v"), function (card) {
    var v = card.querySelector("video"); if (!v) return;
    // the clip's own first frame shows until it plays; our screen stands in only if the clip is missing
    v.addEventListener("error", function () { if (v.dataset.fallback) { v.poster = v.dataset.fallback; v.removeAttribute("src"); v.load(); } }, true);
    if (still) return;
    var play = function () { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) play(); else v.pause(); }, { threshold: .4 }).observe(card);   // every clip plays while in view
  });

  // other service areas carousel: the buttons scroll by one card; each disables at its end
  [].forEach.call(document.querySelectorAll(".svx-car"), function (sec) {
    var track = sec.querySelector(".svx-car-track"), btns = [].slice.call(sec.querySelectorAll(".svx-car-btn"));
    var upd = function () { btns[0].disabled = track.scrollLeft < 4; btns[1].disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4; };
    btns.forEach(function (b) { b.addEventListener("click", function () {
      var card = track.children[0], step = card ? card.getBoundingClientRect().width + 24 : track.clientWidth * .8;
      track.scrollBy({ left: step * +b.dataset.dir, behavior: still ? "auto" : "smooth" });
    }); });
    track.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  });

  // Lime sweep on the section headings
  if (still) return;
  var heads = [].slice.call(document.querySelectorAll(".svx-hd h2, .svx-area h2, .svx-faq h2, .svx-inc > h2, .svx-run-hd h2"));
  var L = [168, 216, 42];
  var sets = heads.map(function (h) {
    h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
    var chars = [];
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var word = document.createElement("span"); word.className = "lit-w"; word.setAttribute("aria-hidden", "true");
        for (var k = 0; k < w.length; k++) { var c = document.createElement("span"); c.className = "lit-c"; c.textContent = w[k]; word.appendChild(c); chars.push(c); }
        frag.appendChild(word);
      });
      n.parentNode.replaceChild(frag, n);
    });
    return { h: h, chars: chars, K: getComputedStyle(h).color.match(/\d+/g).slice(0, 3).map(Number) };
  });
  var ticking = false;
  var paint = function () {
    ticking = false;
    var vh = innerHeight;
    sets.forEach(function (o) {
      var r = o.h.getBoundingClientRect(), N = o.chars.length;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = Math.max(0, Math.min(1, (vh * 0.92 - r.top) / (vh * 0.6)));
      var front = p * (N + 16);
      for (var i = 0; i < N; i++) {
        var t = Math.max(0, Math.min(1, (front - i) / 16)), c = o.chars[i];
        c.style.opacity = (0.16 + 0.84 * Math.min(1, t * 2)).toFixed(3);
        var m = t < 0.3 ? 0 : (t - 0.3) / 0.7;
        if (t === 0 || t === 1) c.style.removeProperty("color");
        else c.style.setProperty("color", "rgb(" + L.map(function (v, j) { return Math.round(v + (o.K[j] - v) * m); }).join(",") + ")", "important");
      }
    });
  };
  var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); paint();
})();
