// SlipPane site — view-aware media playback, mobile navigation, and progressive enhancement.
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Videos with data-autoplay play muted/looped only while ≥40% visible.
  var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-autoplay]"));
  var videoObserver = null;
  function loadVideo(v) {
    if (v.dataset.src && !v.src) v.src = v.dataset.src;
  }
  function apply() {
    if (videoObserver) {
      videoObserver.disconnect();
      videoObserver = null;
    }
    if (reduced.matches) {
      vids.forEach(function (v) {
        v.removeAttribute("autoplay");
        loadVideo(v);
        v.pause();
        v.controls = true;
      });
      return;
    }
    vids.forEach(function (v) { v.controls = false; });
    videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.intersectionRatio >= 0.4) {
          loadVideo(v);
          v.play().catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: [0, 0.4] });
    vids.forEach(function (v) { videoObserver.observe(v); });
  }
  apply();
  reduced.addEventListener ? reduced.addEventListener("change", apply) : reduced.addListener(apply);

  // Carousel prev/next + arrow keys.
  document.querySelectorAll(".carousel").forEach(function (car) {
    var track = car.querySelector(".car-track");
    var step = function (dir) {
      var fig = track.querySelector("figure");
      var w = fig ? fig.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * w, behavior: "smooth" });
    };
    var prev = car.querySelector(".car-prev");
    var next = car.querySelector(".car-next");
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); }
      if (e.key === "ArrowRight") { step(1); e.preventDefault(); }
    });
  });

  document.querySelectorAll(".tile").forEach(function (tile) {
    var link = tile.querySelector("a.cap");
    if (!link) return;
    tile.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      if (reduced.matches && e.target.closest("video")) return;
      window.location.href = link.href;
    });
  });

  // Mobile nav.
  var tog = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (tog && navLinks) {
    var setNav = function (open) {
      navLinks.classList.toggle("open", open);
      tog.setAttribute("aria-expanded", open ? "true" : "false");
    };
    tog.addEventListener("click", function () {
      setNav(!navLinks.classList.contains("open"));
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false);
    });
  }

  // OS-aware download labels (#site). ?os=mac|win|other overrides for testing.
  (function () {
    var q = new URLSearchParams(location.search).get("os");
    var os;
    if (q === "mac" || q === "win" || q === "other") {
      os = q;
    } else {
      var p = (navigator.userAgentData && navigator.userAgentData.platform) ||
        navigator.platform || navigator.userAgent || "";
      p = p.toLowerCase();
      if (/iphone|ipad|android/.test(p)) os = "other";
      else if (p.indexOf("mac") >= 0) os = "mac";
      else if (p.indexOf("win") >= 0) os = "win";
      else os = "other";
    }
    document.documentElement.dataset.os = os;
    document.querySelectorAll(".nav-dl").forEach(function (a) {
      if (os === "mac") a.textContent = "Download for Mac";
      else if (os === "win") a.textContent = "Download for Windows";
    });
  })();

  // Copy buttons.
  document.querySelectorAll(".copy-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var done = function () {
        var t = b.textContent;
        b.textContent = "Copied";
        setTimeout(function () { b.textContent = t; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(b.dataset.copy).then(done).catch(function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = b.dataset.copy;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        ta.remove();
      }
    });
  });

  // Media theme toggle — every product video carries data-src-light /
  // data-poster-light; the nav toggle swaps sources + posters page-wide
  // and remembers the choice.
  var mediaKey = "sp-media-theme";
  var themed = document.querySelectorAll("video[data-src-light]");
  themed.forEach(function (v) {
    v.dataset.srcDark = v.dataset.src || v.getAttribute("src") || "";
    v.dataset.posterDark = v.getAttribute("poster") || "";
  });
  var themedImgs = document.querySelectorAll("img[data-src-light]");
  themedImgs.forEach(function (img) {
    img.dataset.srcDark = img.getAttribute("src") || "";
  });
  function mediaTheme(t) {
    document.documentElement.dataset.media = t;
    themed.forEach(function (v) {
      var src = t === "light" ? v.dataset.srcLight : v.dataset.srcDark;
      var poster = t === "light" ? v.dataset.posterLight : v.dataset.posterDark;
      var playing = !v.paused;
      if (poster) v.poster = poster;
      if (v.dataset.src !== undefined) v.dataset.src = src;
      if (v.getAttribute("src") || v.src) {
        v.removeAttribute("src");
        v.src = src;
        v.load();
      }
      if (playing && !reduced.matches) v.play().catch(function () {});
    });
    themedImgs.forEach(function (img) {
      img.src = t === "light" ? img.dataset.srcLight : img.dataset.srcDark;
    });
    document.querySelectorAll(".media-theme button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.theme === t ? "true" : "false");
    });
    try { localStorage.setItem(mediaKey, t); } catch (e) {}
  }
  document.querySelectorAll(".media-theme button").forEach(function (b) {
    b.addEventListener("click", function () { mediaTheme(b.dataset.theme); });
  });
  try {
    if (localStorage.getItem(mediaKey) === "light") mediaTheme("light");
  } catch (e) {}
})();
