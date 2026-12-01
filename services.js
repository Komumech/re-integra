(function () {
  /* ================= join modal (same as home) ================= */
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
  function modalOpen() {
    return joinModal && !joinModal.hidden;
  }
  document.querySelectorAll(".join-integra").forEach(function (button) {
    button.addEventListener("click", function (event) {
      if (button.tagName === "A") event.preventDefault();
      openJoinModal();
    });
  });
  if (joinModal) {
    joinModal
      .querySelectorAll(".join-modal-close, .join-modal-backdrop")
      .forEach(function (button) {
        button.addEventListener("click", closeJoinModal);
      });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modalOpen()) closeJoinModal();
  });

  /* ================= helpers ================= */
  var $ = function (s, c) {
      return (c || document).querySelector(s);
    },
    $$ = function (s, c) {
      return [].slice.call((c || document).querySelectorAll(s));
    };
  function cl(x, a, b) {
    return x < a ? a : x > b ? b : x;
  }
  function ease(p) {
    return p * p * (3 - 2 * p);
  }
  function seg(p, a, b) {
    return cl((p - a) / (b - a), 0, 1);
  }
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var smallMQ = matchMedia("(max-aspect-ratio: 6/5), (max-width: 780px)");

  var IDS = ["hero", "savings", "loans", "coops", "cta"],
    /* where "go to section" lands, in viewports past the section's top */
    LAND = { hero: 0, savings: 0.45, loans: 0.45, coops: 0.45, cta: 0.2 };

  var programmaticScroll = false,
    S = {},
    vh,
    vw,
    y = 0,
    ty = 0,
    maxY = 0,
    small = false,
    menuOpen = false;

  /* ================= elements ================= */
  var heroPhoto = $("#heroPhoto"),
    heroCopy = $("#heroCopy"),
    heroShade = $("#heroShade"),
    hint = $("#hint");

  var chaps = $$(".chap").map(function (el) {
    var counters = $$("[data-count]", el);
    return {
      id: el.id,
      el: el,
      pin: $(".pin", el),
      rv: $$(".rv", el),
      img: $(".pimg", el),
      inner: $(".pimg > i", el),
      stats: $$(".pstat", el),
      counters: counters,
      counting: false,
      cid: 0,
    };
  });
  var cta = $("#cta"),
    rs = $$(".rs", cta);

  var par = $$("[data-par]").map(function (el) {
    return { el: el, f: parseFloat(el.dataset.par), base: 0 };
  });

  /* ================= count-up (per chapter) ================= */
  function setCount(c, f) {
    c.counters.forEach(function (el) {
      el.textContent =
        (el.dataset.pre || "") +
        Math.round(+el.dataset.count * f) +
        (el.dataset.suf || "");
    });
  }
  function runCount(c) {
    var id = ++c.cid,
      t0 = performance.now();
    (function tick(n) {
      if (id !== c.cid) return;
      var p = cl((n - t0) / 1500, 0, 1);
      setCount(c, 1 - Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  chaps.forEach(function (c) {
    setCount(c, reduce ? 1 : 0);
  });

  /* ================= dots ================= */
  var dots = $("#dots"),
    lastActive = -1;
  IDS.forEach(function (id, k) {
    var b = document.createElement("button");
    b.setAttribute("aria-label", "Go to section " + (k + 1));
    b.onclick = function () {
      go(id);
    };
    dots.appendChild(b);
  });

  /* ================= measuring ================= */
  function measure() {
    vh = innerHeight;
    vw = innerWidth;
    small = smallMQ.matches;
    IDS.forEach(function (id) {
      var e = $("#" + id);
      S[id] = { el: e, top: e.offsetTop, h: e.offsetHeight };
    });
    par.forEach(function (it) {
      it.el.style.translate = "";
      var r = it.el.getBoundingClientRect();
      it.base = r.top + (window.pageYOffset || 0) + r.height / 2;
    });
    maxY = Math.max(0, document.documentElement.scrollHeight - vh);
  }

  /* ================= render: everything is a function of scroll ================= */
  function render() {
    var s = cl(y / vh, 0, 1),
      i;

    /* hero: photo drifts, copy leaves faster (same feel as home) */
    heroPhoto.style.transform =
      "translate3d(0," + y * 0.28 + "px,0) scale(" + (1.02 + 0.05 * s) + ")";
    heroCopy.style.transform = "translate3d(0," + -y * 0.2 + "px,0)";
    heroCopy.style.opacity = 1 - cl(s * 1.35, 0, 1);
    heroShade.style.opacity = s * 0.55;
    hint.style.opacity = y > 30 ? 0 : 1;

    /* product chapters */
    chaps.forEach(function (c) {
      var sc = S[c.id],
        top = sc.top,
        h = sc.h,
        /* reveal: runs while the chapter slides up over the previous one */
        r = reduce
          ? 1
          : small
            ? seg(y, top - vh * 0.85, top - vh * 0.2)
            : seg(y, top - vh * 0.55, top + vh * 0.35),
        g = ease(seg(r, 0.05, 0.85));

      /* text: staggered rise */
      c.rv.forEach(function (el, k) {
        var q = ease(seg(r, k * 0.07, 0.5 + k * 0.07));
        el.style.opacity = q;
        el.style.transform = "translate3d(0," + (1 - q) * 30 + "px,0)";
      });

      /* image: wipes up from the bottom, inner photo drifts */
      c.img.style.clipPath =
        "inset(" + (1 - g) * 100 + "% 0 0 0 round 24px)";
      var pq = cl((y - (top - vh)) / (h + vh), 0, 1);
      c.inner.style.transform =
        "translate3d(0," + (reduce ? 0 : (pq - 0.5) * -9) + "%,0)";

      /* stats: pop in one by one after the image */
      c.stats.forEach(function (el, k) {
        var q = ease(seg(r, 0.55 + k * 0.08, 0.85 + k * 0.08));
        el.style.opacity = q;
        el.style.transform = "translate3d(0," + (1 - q) * 18 + "px,0)";
      });

      /* count-up fires once the stats land, resets if you scroll back */
      if (c.counters.length && !reduce) {
        if (r > 0.85 && !c.counting) {
          c.counting = true;
          runCount(c);
        } else if (r < 0.5 && c.counting) {
          c.counting = false;
          c.cid++;
          setCount(c, 0);
        }
      }

      /* exit: the next chapter covers this one, which steps back and dims */
      if (!small && !reduce) {
        var n = ease(seg(y, top + h - vh * 2, top + h - vh));
        c.pin.style.transform = "scale(" + (1 - 0.07 * n) + ")";
        c.pin.style.setProperty("--dim", 0.6 * n);
      } else {
        c.pin.style.transform = "";
        c.pin.style.setProperty("--dim", 0);
      }
    });

    /* CTA: staggered rise as it slides in */
    var ct = S.cta.top,
      cr = reduce ? 1 : seg(y, ct - vh * 0.45, ct + vh * 0.1);
    rs.forEach(function (el, k) {
      var q = ease(seg(cr, k * 0.12, 0.6 + k * 0.12));
      el.style.opacity = q;
      el.style.transform = "translate3d(0," + (1 - q) * 34 + "px,0)";
    });

    /* free-flowing parallax layers */
    for (i = 0; i < par.length; i++) {
      var it = par[i],
        off = it.base - y - vh / 2;
      if (Math.abs(off) < vh * 1.6)
        it.el.style.translate = "0 " + off * it.f + "px";
    }

    /* dots + ui colour (every section here is dark or blue) */
    var act = 0;
    IDS.forEach(function (id, k) {
      if (y + vh * 0.5 >= S[id].top) act = k;
    });
    if (act !== lastActive) {
      lastActive = act;
      document.documentElement.style.setProperty("--ui", "#fff");
      $$("button", dots).forEach(function (b, j) {
        b.classList.toggle("on", j === act);
      });
    }
  }

  /* ================= scrolling (same engine as home) ================= */
  function go(id) {
    ty = cl(S[id].top + LAND[id] * vh, 0, maxY);
    if (small) {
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
  addEventListener(
    "wheel",
    function (e) {
      if (menuOpen || modalOpen() || e.ctrlKey) return;
      e.preventDefault();
      programmaticScroll = true;
      ty = cl(
        ty + e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? vh : 1),
        0,
        maxY,
      );
    },
    { passive: false },
  );
  addEventListener(
    "scroll",
    function () {
      if (programmaticScroll) return;
      y = ty = window.pageYOffset || 0;
      frame.last = -1;
    },
    { passive: true },
  );
  addEventListener(
    "touchstart",
    function () {
      if (!programmaticScroll) return;
      programmaticScroll = false;
      y = ty = window.pageYOffset || 0;
      frame.last = -1;
    },
    { passive: true },
  );
  addEventListener("keydown", function (e) {
    if (modalOpen()) return;
    if (menuOpen) {
      if (e.key === "Escape") toggleMenu(false);
      return;
    }
    var t = e.target && e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA") return;
    var k = e.key,
      d = 0;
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

  /* ================= menu (same as home) ================= */
  var menu = $("#menu"),
    burger = $("#burger");
  $$(".m-it", menu).forEach(function (el, k) {
    el.style.setProperty("--i", k);
  });
  function toggleMenu(on) {
    menuOpen = on;
    document.body.classList.toggle("menu-open", on);
    menu.classList.toggle("open", on);
    burger.classList.toggle("open", on);
    burger.setAttribute("aria-expanded", on);
    burger.setAttribute("aria-label", on ? "Close menu" : "Open menu");
    document.documentElement.style.setProperty("--ui", "#fff");
  }
  burger.addEventListener("click", function () {
    toggleMenu(!menuOpen);
  });
  $$("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.getAttribute("href") !== "#") return;
      e.preventDefault();
      if (menuOpen) toggleMenu(false);
      go(a.dataset.go);
    });
  });

  /* ================= start ================= */
  measure();
  y = ty = window.pageYOffset || 0;
  render();
  addEventListener("load", function () {
    measure();
    frame.last = -1;
  });
  requestAnimationFrame(frame);
})();
