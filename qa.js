/* FAQ accordion: animate the answer's height when a question opens or closes, one open at a time.
   The native name="" grouping closes the other item instantly, so the group is handled here instead. */
(function () {
  var items = document.querySelectorAll("details.qa");
  if (!items.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var EASE = "cubic-bezier(.22, .8, .24, 1)";

  items.forEach(function (d) {
    var s = d.querySelector("summary");
    if (!s) return;
    var body = document.createElement("div");
    body.className = "qa-body";
    while (s.nextSibling) body.appendChild(s.nextSibling);
    d.appendChild(body);
    if (d.name) { d.dataset.group = d.name; d.removeAttribute("name"); }

    s.addEventListener("click", function (e) {
      e.preventDefault();
      if (d.open && !d.classList.contains("is-closing")) close(d); else open(d);
    });
  });

  function run(d, from, to, ms, done) {
    var body = d.querySelector(".qa-body");
    if (d._anim) d._anim.cancel();
    if (reduce.matches) { done && done(); return; }
    d._anim = body.animate(
      [{ height: from + "px", opacity: to ? 0.2 : 1 }, { height: to + "px", opacity: to ? 1 : 0 }],
      { duration: ms, easing: EASE }
    );
    d._anim.onfinish = function () { d._anim = null; done && done(); };
  }

  function open(d) {
    var g = d.dataset.group;
    if (g) items.forEach(function (o) { if (o !== d && o.dataset.group === g && o.open && !o.classList.contains("is-closing")) close(o); });
    var body = d.querySelector(".qa-body");
    var from = d.open ? body.getBoundingClientRect().height : 0;
    d.classList.remove("is-closing");
    d.open = true;
    run(d, from, body.scrollHeight, 380);
  }

  function close(d) {
    var body = d.querySelector(".qa-body");
    var from = body.getBoundingClientRect().height;
    d.classList.add("is-closing");
    run(d, from, 0, 300, function () { d.open = false; d.classList.remove("is-closing"); });
  }
})();
