/* Joseph Akintayo — portfolio behaviour
   theme toggle · timeline rail · hero scrubber · work filters · lightbox · form */
(function () {
  "use strict";

  /* ---------- theme ---------- */
  var root = document.documentElement;
  function readStored() {
    try { return localStorage.getItem("ja-theme"); } catch (e) { return null; }
  }
  function store(v) {
    try { localStorage.setItem("ja-theme", v); } catch (e) {}
  }
  /* dark is the intended first impression; a stored choice always wins */
  var saved = readStored();
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-toggle-theme]");
    if (!t) return;
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    store(next);
    t.setAttribute("aria-label", next === "light" ? "Switch to dark mode" : "Switch to light mode");
  });

  /* ---------- mobile sheet ---------- */
  var sheet = document.querySelector(".sheet");
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-open-menu]")) { sheet.setAttribute("data-open", "true"); }
    else if (e.target.closest("[data-close-menu]") || (sheet && sheet.getAttribute("data-open") === "true" && e.target.closest(".sheet a"))) {
      sheet.setAttribute("data-open", "false");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (sheet) sheet.setAttribute("data-open", "false");
      var lb = document.querySelector(".lb");
      if (lb) lb.setAttribute("data-open", "false");
    }
  });

  /* ---------- timeline rail + nav highlighting ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("section[id]"));
  var railLinks = Array.prototype.slice.call(document.querySelectorAll(".rail a, .navlinks a"));
  var tc = document.querySelector(".rail .tc");
  var prog = document.querySelector(".rail .prog");

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

    if (prog) {
      var railH = prog.parentNode.clientHeight - 124;
      prog.style.height = (ratio * railH) + "px";
    }
    if (tc) {
      /* scroll position read as a timecode — total runtime 02:00 */
      var total = 120;
      var s = Math.round(ratio * total);
      tc.textContent = pad(Math.floor(s / 60)) + ":" + pad(s % 60);
    }

    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= window.innerHeight * 0.38) current = sections[i].id;
    }
    railLinks.forEach(function (a) {
      var on = current && a.getAttribute("href") === "#" + current;
      a.classList.toggle("active", !!on);
      if (on) { a.setAttribute("aria-current", "true"); } else { a.removeAttribute("aria-current"); }
    });
  }
  if (sections.length) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* ---------- hero scrubber ---------- */
  var plate = document.querySelector(".plate");
  var frames = Array.prototype.slice.call(document.querySelectorAll(".strip button"));
  function showFrame(btn) {
    if (!plate || !btn) return;
    plate.style.setProperty("--img", btn.style.getPropertyValue("--img"));
    frames.forEach(function (f) { f.setAttribute("aria-current", f === btn ? "true" : "false"); });
  }
  frames.forEach(function (btn) {
    btn.addEventListener("mouseenter", function () { showFrame(btn); });
    btn.addEventListener("focus", function () { showFrame(btn); });
    btn.addEventListener("click", function () { showFrame(btn); });
  });
  if (frames.length) showFrame(frames[0]);

  /* ---------- work filters ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".sheetgrid .tile"));
  var count = document.querySelector("[data-count]");
  function applyFilter(val) {
    var shown = 0;
    tiles.forEach(function (t) {
      var ok = val === "all" || (t.getAttribute("data-tags") || "").split(" ").indexOf(val) > -1;
      t.hidden = !ok;
      if (ok) shown++;
    });
    if (count) count.textContent = shown + (shown === 1 ? " project" : " projects");
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      applyFilter(c.getAttribute("data-filter"));
    });
  });
  if (chips.length) applyFilter("all");

  /* ---------- lightbox (quick preview without leaving the page) ---------- */
  var lb = document.querySelector(".lb");
  var lbBox = lb && lb.querySelector(".box");
  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-preview]");
    if (trigger && lb) {
      e.preventDefault();
      lbBox.style.setProperty("--img", trigger.getAttribute("data-preview"));
      lbBox.textContent = trigger.getAttribute("data-label") || "";
      lb.setAttribute("data-open", "true");
      var shut = lb.querySelector(".shut");
      if (shut) shut.focus();
      return;
    }
    if (lb && lb.getAttribute("data-open") === "true" && (e.target === lb || e.target.closest(".shut"))) {
      lb.setAttribute("data-open", "false");
    }
  });


  /* ---------- enquiry form ---------- */
  var form = document.querySelector("form[data-enquiry]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      Array.prototype.slice.call(form.querySelectorAll("[required]")).forEach(function (field) {
        var bad = !field.value.trim() || (field.type === "email" && !/^\S+@\S+\.\S+$/.test(field.value));
        field.setAttribute("aria-invalid", bad ? "true" : "false");
        var msg = field.parentNode.querySelector(".err");
        if (msg) msg.style.display = bad ? "block" : "none";
        if (bad) ok = false;
      });
      if (!ok) return;
      form.setAttribute("data-sent", "true");
      var done = document.querySelector(".sent");
      if (done) { done.setAttribute("data-on", "true"); done.focus(); }
    });
  }
})();
