(function () {
  /* ---- join modal (same as homepage) ---- */
  var joinModal = document.getElementById("joinModal");
  function openJoinModal() {
    if (!joinModal) return;
    joinModal.hidden = false;
    document.body.style.overflow = "hidden";
    var close = joinModal.querySelector(".join-modal-close");
    if (close) close.focus();
  }
  function closeJoinModal() {
    if (!joinModal) return;
    joinModal.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll(".join-integra").forEach(function (button) {
    button.addEventListener("click", function (event) {
      if (button.tagName === "A") event.preventDefault();
      openJoinModal();
    });
  });
  if (joinModal) {
    joinModal.querySelectorAll(".join-modal-close, .join-modal-backdrop").forEach(function (button) {
      button.addEventListener("click", closeJoinModal);
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && joinModal && !joinModal.hidden) closeJoinModal();
  });

  var $ = function (s, c) { return (c || document).querySelector(s); },
    $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(p) { return p * p * (3 - 2 * p); }
  function seg(p, a, b) { return cl((p - a) / (b - a), 0, 1); }
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var MQ = matchMedia("(max-aspect-ratio: 6/5), (max-width: 780px)");

  var IDS = ["hero", "story", "vision"],
    LAND = { hero: 0, story: 0.82, vision: 0.7 };
  var programmaticScroll = false,
    S = {}, vh, vw, y = 0, ty = 0, maxY = 0, menuOpen = false;

  /* ---- story words ---- */
  var storyText = $("#storyText"),
    storyWords = [];
  $$("p", storyText).forEach(function (p) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) {
      return "<span>" + w + "</span>";
    }).join(" ");
    storyWords = storyWords.concat($$("span", p));
  });

  /* ---- elements ---- */
  var heroPhoto = $("#heroPhoto"), heroCopy = $("#heroCopy"), heroShade = $("#heroShade"), hint = $("#hint");
  var storyImg = $("#storyImg"), storyBg = $("#storyBg");
  var visionImg = $("#visionImg"), visionBg = $("#visionBg"), visionVeil = $("#visionVeil"),
    visionCopy = $("#visionCopy"), vmItems = $$(".vm-item");
  var par = $$("[data-par]").map(function (el) {
    return { el: el, f: parseFloat(el.dataset.par), base: 0 };
  });

  /* ---- dots ---- */
  var dots = $("#dots"), lastActive = -1;
  IDS.forEach(function (id, k) {
    var b = document.createElement("button");
    b.setAttribute("aria-label", "Go to section " + (k + 1));
    b.onclick = function () { go(id); };
    dots.appendChild(b);
  });
  document.documentElement.style.setProperty("--ui", "#fff");

  function measure() {
    vh = innerHeight;
    vw = innerWidth;
    IDS.forEach(function (id) {
      var e = $("#" + id);
      S[id] = { el: e, top: e.offsetTop, h: e.offsetHeight };
    });
    par.forEach(function (it) {
      it.el.style.translate = "";
      var r = it.el.getBoundingClientRect();
      it.base = r.top + (window.pageYOffset || 0) + r.height / 2;
    });
    maxY = document.documentElement.scrollHeight - vh;
  }
  function prog(id) {
    var s = S[id], d = s.h - vh;
    return d > 0 ? cl((y - s.top) / d, 0, 1) : 0;
  }
  function clip(el, tb, side, r) {
    el.style.clipPath = "inset(" + tb + "% " + side + "% " + tb + "% " + side + "% round " + r + "px)";
  }

  /* ---- render: everything is a function of the scroll position ---- */
  function render() {
    var s = cl(y / vh, 0, 1), mobile = MQ.matches, p, i, g;

    /* hero */
    heroPhoto.style.transform = "translate3d(0," + y * 0.28 + "px,0) scale(" + (1.02 + 0.05 * s) + ")";
    heroCopy.style.transform = "translate3d(0," + -y * 0.2 + "px,0)";
    heroCopy.style.opacity = 1 - cl(s * 1.35, 0, 1);
    heroShade.style.opacity = s * 0.55;
    hint.style.opacity = y > 30 ? 0 : 1;

    /* story: words light up, photo opens from a smaller frame */
    var w;
    p = prog("story");
    if (!mobile) {
      w = seg(p, 0.12, 0.8);
      g = ease(seg(p, 0, 0.25));
    } else {
      var rt = storyText.getBoundingClientRect(), ri = storyImg.getBoundingClientRect();
      w = cl((vh * 0.85 - rt.top) / (rt.height + vh * 0.1), 0, 1);
      g = ease(cl((vh * 0.95 - ri.top) / (vh * 0.5), 0, 1));
    }
    var L = storyWords.length;
    for (i = 0; i < L; i++) {
      var t = cl(w * (L + 6) - i, 0, 1);
      storyWords[i].style.opacity = 0.18 + 0.82 * ease(t);
    }
    clip(storyImg, 12 * (1 - g), 10 * (1 - g), 28);
    storyBg.style.transform = "translate3d(0," + (p - 0.5) * -8 + "%,0) scale(" + (1.14 - 0.1 * g) + ")";

    /* vision + mission: image grows from the centre, then the copy arrives */
    p = prog("vision");
    g = ease(seg(p, 0, 0.3));
    clip(visionImg, (vw > vh ? 16 : 20) * (1 - g), (vw > vh ? 22 : 7) * (1 - g), 28 * (1 - g));
    visionBg.style.transform = "translate3d(0," + (p - 0.5) * -9 + "%,0) scale(" + (1.12 - 0.12 * g) + ")";
    visionVeil.style.opacity = ease(seg(p, 0.22, 0.4));
    var c = ease(seg(p, 0.34, 0.48));
    visionCopy.style.opacity = c;
    visionCopy.style.transform = "translate3d(0," + (1 - c) * 34 + "px,0)";
    vmItems.forEach(function (el, k) {
      var q = ease(seg(p, 0.5 + k * 0.1, 0.64 + k * 0.1));
      el.style.opacity = q;
      el.style.transform = "translate3d(0," + (1 - q) * 30 + "px,0)";
    });

    /* free-flowing parallax layers */
    for (i = 0; i < par.length; i++) {
      var it = par[i], off = it.base - y - vh / 2;
      if (Math.abs(off) < vh * 1.6) it.el.style.translate = "0 " + off * it.f + "px";
    }

    /* dots */
    var act = 0;
    IDS.forEach(function (id, k) {
      if (y + vh * 0.5 >= S[id].top) act = k;
    });
    if (act !== lastActive) {
      lastActive = act;
      $$("button", dots).forEach(function (b, j) { b.classList.toggle("on", j === act); });
    }
  }

  /* ---- scripted scrolling; native touch scroll stays in control ---- */
  function go(id) {
    var l = MQ.matches && id === "story" ? 0 : LAND[id];
    ty = cl(S[id].top + l * Math.max(0, S[id].h - vh), 0, maxY);
    if (vw <= 780) {
      programmaticScroll = false;
      scrollTo({ top: ty, behavior: reduce ? "auto" : "smooth" });
    } else {
      programmaticScroll = true;
    }
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - (frame.t || now)) / 1000);
    frame.t = now;
    if (programmaticScroll) {
      if (!reduce) y += (ty - y) * (1 - Math.exp(-dt * 8));
      else y = ty;
      if (Math.abs(ty - y) < 0.1) {
        y = ty;
        programmaticScroll = false;
      }
      if (Math.abs((window.pageYOffset || 0) - y) > 0.4) scrollTo(0, y);
    } else {
      y = ty = window.pageYOffset || 0;
    }
    if (frame.last !== y) {
      frame.last = y;
      render();
    }
    requestAnimationFrame(frame);
  }
  addEventListener("wheel", function (e) {
    if (menuOpen || e.ctrlKey) return;
    e.preventDefault();
    programmaticScroll = true;
    ty = cl(ty + e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1), 0, maxY);
  }, { passive: false });
  addEventListener("scroll", function () {
    if (programmaticScroll) return;
    y = ty = window.pageYOffset || 0;
    frame.last = -1;
  }, { passive: true });
  addEventListener("touchstart", function () {
    if (!programmaticScroll) return;
    programmaticScroll = false;
    y = ty = window.pageYOffset || 0;
    frame.last = -1;
  }, { passive: true });
  addEventListener("keydown", function (e) {
    if (menuOpen) {
      if (e.key === "Escape") toggleMenu(false);
      return;
    }
    if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    var k = e.key, d = 0;
    if (k === "ArrowDown") d = 90;
    else if (k === "ArrowUp") d = -90;
    else if (k === "PageDown" || (k === " " && !e.shiftKey)) d = vh * 0.85;
    else if (k === "PageUp" || (k === " " && e.shiftKey)) d = -vh * 0.85;
    else if (k === "Home") {
      programmaticScroll = true;
      ty = 0;
      e.preventDefault();
      return;
    } else if (k === "End") {
      programmaticScroll = true;
      ty = maxY;
      e.preventDefault();
      return;
    }
    if (d) {
      e.preventDefault();
      programmaticScroll = true;
      ty = cl(ty + d, 0, maxY);
    }
  });
  addEventListener("resize", function () {
    measure();
    programmaticScroll = false;
    y = ty = cl(window.pageYOffset || 0, 0, maxY);
    frame.last = -1;
  });

  /* ---- menu (same as homepage) ---- */
  var menu = $("#menu"), burger = $("#burger");
  $$(".m-it", menu).forEach(function (el, k) { el.style.setProperty("--i", k); });
  function toggleMenu(on) {
    menuOpen = on;
    document.body.classList.toggle("menu-open", on);
    menu.classList.toggle("open", on);
    burger.classList.toggle("open", on);
    burger.setAttribute("aria-expanded", on);
    burger.setAttribute("aria-label", on ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () { toggleMenu(!menuOpen); });
  $$("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.getAttribute("href") !== "#") return;
      e.preventDefault();
      if (menuOpen) toggleMenu(false);
      go(a.dataset.go);
    });
  });

  /* ---- start ---- */
  measure();
  y = ty = window.pageYOffset || 0;
  render();
  addEventListener("load", function () {
    measure();
    frame.last = -1;
  });
  requestAnimationFrame(frame);
})();
