/* Tamsin Kaplan · personal site */
(function () {
  "use strict";

  // ---- settings you may want to change ----------------------------------
  // Put the CV PDF at assets/cv.pdf and set this to "assets/cv.pdf" to show a Download button.
  var CV_URL = "";
  // The email address is assembled here so it is not sitting in the page for scrapers.
  var EMAIL = ["tamsinkaplan", "gmail.com"].join("@");
  // -----------------------------------------------------------------------

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // ---- CV download button ------------------------------------------------
  if (CV_URL) {
    var dl = $("#cv-download");
    dl.href = CV_URL;
    dl.hidden = false;
  }

  // ---- greeting: optional ?company=Name personalisation, then typed ------
  (function greeting() {
    var typed = $("#greet-typed");
    var caret = $(".caret");
    var companyEl = $("#greet-company");
    var base = "Lovely to meet you, I'm Tamsin.";
    var company = "";
    try {
      company = (new URLSearchParams(location.search).get("company") || "").trim().slice(0, 40);
      // letters, numbers, spaces and a few harmless symbols only
      if (!/^[\p{L}\p{N} &.'\-]+$/u.test(company)) company = "";
    } catch (e) { company = ""; }

    var prefix = company ? "Welcome, " + company + "! " : "";
    if (company) {
      companyEl.textContent = prefix;
      $("#speech").setAttribute("aria-label", prefix + base);
    }
    if (reduceMotion) { caret.classList.add("done"); return; }

    typed.textContent = "";
    var i = 0;
    (function tick() {
      i++;
      typed.textContent = base.slice(0, i);
      if (i < base.length) setTimeout(tick, 38);
      else setTimeout(function () { caret.classList.add("done"); }, 900);
    })();
  })();

  // ---- reveal on scroll --------------------------------------------------
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // ---- stat counters -----------------------------------------------------
  (function counters() {
    var nums = $$("[data-count]");
    function run(el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = null, dur = 1100;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      nums.forEach(function (n) { cio.observe(n); });
    } else {
      nums.forEach(run);
    }
  })();

  // ---- places map --------------------------------------------------------
  (function places() {
    var map = $("#map");
    if (!map) return;

    var PLACES = {
      ch: { name: "Switzerland", tier: "Lived", text: "Zürich is home base: first UBS, now Finnova. German fluent, Swiss B permit." },
      uk: { name: "United Kingdom", tier: "Lived", text: "British citizen and a native English speaker." },
      nl: { name: "Netherlands", tier: "Lived", text: "Rotterdam. M.Sc. in Strategy Economics at Erasmus University, with a focus on statistics and on how firms work, from startups to corporates." },
      au: { name: "Australia", tier: "Lived", text: "Melbourne. B.Com. in Economics and Marketing at the University of Melbourne." },
      il: { name: "Israel", tier: "Worked", text: "Herzliya. Selected by the Head of Israel for a UBS assignment: improved the local desk's onboarding and doubled monthly account openings." },
      lt: { name: "Lithuania", tier: "Roots", text: "Lithuanian citizen. Part of my heritage." },
      za: { name: "South Africa", tier: "Roots", text: "Part of my heritage." },
      mu: { name: "Mauritius", tier: "Roots", text: "Part of my heritage." }
    };
    var VIEWS = {
      world: [0, 0, 960, 500],
      europe: [450, 64, 140, 76],
      levant: [488, 98, 112, 60]
    };
    var VIEW_OF = { ch: "europe", uk: "europe", nl: "europe", lt: "europe", il: "levant", au: "world", za: "world", mu: "world" };
    var BASE_R = 4.6;

    var chips = $$("#place-chips .chip");
    var current = null;
    var vb = VIEWS.world.slice();
    var anim = null;

    function setViewBox(v) {
      vb = v;
      map.setAttribute("viewBox", v.join(" "));
      var k = v[2] / 960;
      $$(".pin", map).forEach(function (p) {
        $$("circle", p).forEach(function (c) {
          var base = parseFloat(c.getAttribute("data-r"));
          c.setAttribute("r", (base * Math.max(k, 0.22)).toFixed(2));
        });
      });
    }
    function tweenTo(target) {
      if (anim) cancelAnimationFrame(anim);
      if (reduceMotion) { setViewBox(target); return; }
      var from = vb.slice(), t0 = null, dur = 650;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        setViewBox(from.map(function (f, i) { return f + (target[i] - f) * e; }));
        if (p < 1) anim = requestAnimationFrame(step);
      }
      anim = requestAnimationFrame(step);
    }

    function select(id, moveView) {
      var place = PLACES[id];
      if (!place) return;
      current = id;
      chips.forEach(function (c) { c.setAttribute("aria-selected", c.getAttribute("data-id") === id ? "true" : "false"); });
      $$(".pin", map).forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-id") === id); });
      $$(".country", map).forEach(function (c) { c.classList.toggle("active", c.getAttribute("data-id") === id); });
      $$(".arc", map).forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-id") === id); });
      $("#place-tier").textContent = place.tier;
      $("#place-name").textContent = place.name;
      $("#place-text").textContent = place.text;
      if (moveView !== false) tweenTo(VIEWS[VIEW_OF[id]]);
    }

    chips.forEach(function (c) {
      c.addEventListener("click", function () { select(c.getAttribute("data-id")); });
    });
    $$(".pin", map).forEach(function (p) {
      p.addEventListener("click", function () { select(p.getAttribute("data-id")); });
    });

    // Initial state, then reveal the flight paths from Zürich once the map is on screen.
    $$(".pin circle", map).forEach(function (c) { c.setAttribute("data-r", c.getAttribute("r")); });
    select("ch", false);
    setViewBox(VIEWS.world);

    function drawArcs() {
      $$(".arc", map).forEach(function (a, i) {
        setTimeout(function () { a.classList.add("drawn"); }, reduceMotion ? 0 : 250 + i * 160);
      });
    }
    if ("IntersectionObserver" in window) {
      var mio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { drawArcs(); mio.disconnect(); }
      }, { threshold: 0.35 });
      mio.observe(map);
    } else { drawArcs(); }
  })();

  // ---- scripted assistant ------------------------------------------------
  (function assistant() {
    var chat = $("#chat");
    var ANSWERS = {
      do: { q: "What does Tamsin do?", a: "She is a Senior Consultant in AI and digital banking at Finnova. She developed Finnova's first AI consulting offering for Swiss banks and has presented it to 30+ banks, up to C-level. Before that she spent three years at UBS in client advisory, sales strategy and transformation projects." },
      want: { q: "What is she looking for?", a: "Partnerships roles built on people and connection, with an international angle. She is happy to talk about the sector." },
      where: { q: "Where is she based?", a: "Zürich, Switzerland, on a Swiss B permit. She has lived and worked in five countries, and holds British and Lithuanian citizenship." },
      lang: { q: "Languages?", a: "English (native) and German (fluent)." },
      built: { q: "What has she built?", a: "A 3D festival world, a browser game, a podcast website and AI-made video and photo content. <a href=\"#build\">See the projects</a>." },
      people: { q: "Is she a people person?", a: "Very much. Her strengths are winning people over, emotional intelligence and developing others, and she recently got 30 people from 18 nationalities in one place on one day. <a href=\"#people\">See how</a>. Want to meet her? <a href=\"#message-form\" data-focus=\"m-name\">Leave a message</a>." }
    };

    function bubble(cls, html, isHtml) {
      var d = document.createElement("div");
      d.className = "bubble " + cls;
      if (isHtml) d.innerHTML = html; else d.textContent = html;
      chat.appendChild(d);
      chat.scrollTop = chat.scrollHeight;
      return d;
    }
    $$("#ask-chips .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var item = ANSWERS[chip.getAttribute("data-q")];
        if (!item) return;
        bubble("bubble-me", item.q, false);
        var typing = bubble("bubble-bot", "…", false);
        setTimeout(function () { typing.innerHTML = item.a; chat.scrollTop = chat.scrollHeight; }, reduceMotion ? 0 : 450);
      });
    });
    chat.addEventListener("click", function (e) {
      var f = e.target.getAttribute && e.target.getAttribute("data-focus");
      if (f) { setTimeout(function () { var el = document.getElementById(f); if (el) el.focus(); }, 400); }
    });
  })();

  // ---- message form: opens the visitor's email app, prefilled ------------
  (function messageForm() {
    var form = $("#message-form");
    var note = $("#form-note");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var msg = form.elements.msg.value.trim();
      if (!name || !msg) return;
      var subject = "Hello from " + name;
      var body = msg + "\n\n" + name;
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      note.textContent = "Thank you! If your email app did not open, find Tamsin on LinkedIn instead.";
    });
  })();
})();
