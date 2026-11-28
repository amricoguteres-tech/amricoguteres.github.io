(function () {
  "use strict";

  var app = window.EL_APP;
  if (!app) throw new Error("Explore Lampung core did not load.");
  var doc = app.doc;
  var $ = app.$;
  var $$ = app.$$;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initScrollProgress() {
    var progress = $(".scroll-progress");
    if (!progress) return;

    function update() {
      var top = window.scrollY || doc.documentElement.scrollTop;
      var height = doc.documentElement.scrollHeight - window.innerHeight;
      var ratio = height > 0 ? Math.min(1, Math.max(0, top / height)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function initMobileMenuSequence() {
    $$(".mobile-nav li").forEach(function (item, index) {
      item.style.setProperty("--nav-i", String(index));
    });
  }

  function initImageMotion() {
    var medias = $$(".media");
    if (!medias.length) return;

    if (reduced || !("IntersectionObserver" in window)) {
      medias.forEach(function (media) {
        media.classList.add("motion-image-ready", "is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("motion-image-ready", "is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    medias.forEach(function (media) {
      observer.observe(media);
    });
  }

  function initHeroParallax() {
    if (reduced || window.innerWidth < 901) return;
    var hero = $(".hero");
    var activeImage = null;
    var frame = null;

    function update() {
      var rect = hero.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      activeImage = $(".hero-slide.is-active .hero-slide__image");
      if (activeImage) {
        var offset = Math.max(-14, Math.min(14, rect.top * -0.018));
        activeImage.style.transform =
          "translate3d(0," + offset.toFixed(2) + "px,0) scale(1.045)";
      }
      frame = null;
    }

    window.addEventListener("scroll", function () {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    }, { passive: true });
  }

  function initMediaParallax() {
    if (reduced || window.innerWidth < 901) return;
    var targets = $$(".dest-card__media img, .experience img, .spotlight__media img");
    if (!targets.length) return;
    var frame = null;

    function update() {
      targets.forEach(function (image) {
        var rect = image.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        var progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        var offset = (progress - 0.5) * 10;
        image.style.translate = "0 " + offset.toFixed(2) + "px";
      });
      frame = null;
    }

    window.addEventListener("scroll", function () {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    }, { passive: true });
  }

  function initMagneticButtons() {
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
    $$(".hero__actions .btn").forEach(function (button) {
      button.addEventListener("mousemove", function (event) {
        var rect = button.getBoundingClientRect();
        var x = event.clientX - rect.left - rect.width / 2;
        var y = event.clientY - rect.top - rect.height / 2;
        button.style.transform =
          "translate(" + (x * 0.08).toFixed(2) + "px," +
          (y * 0.12).toFixed(2) + "px)";
      });
      button.addEventListener("mouseleave", function () {
        button.style.transform = "";
      });
    });
  }

  function initCursorFollower() {
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
    var follower = doc.createElement("span");
    follower.className = "cursor-follower";
    follower.setAttribute("aria-hidden", "true");
    doc.body.appendChild(follower);

    window.addEventListener("mousemove", function (event) {
      follower.style.left = event.clientX + "px";
      follower.style.top = event.clientY + "px";
      follower.style.opacity = "0.82";
    }, { passive: true });

    $$("a, button, summary").forEach(function (control) {
      control.addEventListener("mouseenter", function () {
        follower.classList.add("is-active");
      });
      control.addEventListener("mouseleave", function () {
        follower.classList.remove("is-active");
      });
    });
  }

  function initActiveNav() {
    var links = $$(".nav-desktop a[href^='#'], .mobile-nav a[href^='#']");
    var sections = $$("main section[id]");
    if (!links.length || !sections.length) return;

    function update() {
      var current = "";
      var line = window.scrollY + window.innerHeight * 0.28;
      sections.forEach(function (section) {
        if (section.offsetTop <= line) current = section.id;
      });

      links.forEach(function (link) {
        var target = link.getAttribute("href");
        link.classList.toggle("is-active", target === "#" + current);
      });
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function initDestinationRail() {
    var grid = $(".dest-grid");
    if (!grid || window.innerWidth < 1180) return;

    var cards = $$("[data-dest-card]", grid);
    var railName = doc.createElement("p");
    railName.className = "dest-active-name";
    railName.setAttribute("aria-live", "polite");
    var host = grid.parentElement;
    host.insertBefore(railName, grid);

    var progress = doc.createElement("span");
    progress.className = "dest-rail-progress";
    host.appendChild(progress);

    function update() {
      var max = Math.max(1, grid.scrollWidth - grid.clientWidth);
      var ratio = grid.scrollLeft / max;
      progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)).toFixed(4) + ")";

      var active = cards[0];
      var nearest = Infinity;
      cards.forEach(function (card) {
        var rect = card.getBoundingClientRect();
        var distance = Math.abs(rect.left - grid.getBoundingClientRect().left);
        if (distance < nearest) {
          nearest = distance;
          active = card;
        }
      });
      var title = $(".dest-card__title", active);
      railName.textContent = title ? title.textContent.trim() : "";
    }

    grid.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initPageTransition() {
    var wipe = doc.createElement("div");
    wipe.className = "page-wipe";
    wipe.setAttribute("aria-hidden", "true");
    doc.body.appendChild(wipe);

    function enter() {
      wipe.className = "page-wipe";
      window.requestAnimationFrame(function () {
        wipe.classList.add("is-leaving");
        window.setTimeout(function () {
          wipe.className = "page-wipe";
        }, 560);
      });
    }

    window.addEventListener("pageshow", enter);
    if (reduced) return;

    $$("a[href]").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) === "#" || href.indexOf("mailto:") === 0) return;
      var url;
      try {
        url = new URL(link.href, window.location.href);
      } catch (error) {
        return;
      }
      if (url.origin !== window.location.origin) return;

      link.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        wipe.className = "page-wipe";
        wipe.classList.add("is-entering");
        window.setTimeout(function () {
          window.location.href = url.href;
        }, 520);
      });
    });
  }

  function initJourney() {
    var journey = $("[data-journey]");
    if (!journey) return;
    var chapters = $$("[data-journey-chapter]", journey);
    var markers = $$("[data-journey-marker]", journey);
    if (!chapters.length) return;

    function setActive(index) {
      chapters.forEach(function (chapter, chapterIndex) {
        chapter.classList.toggle("is-active", chapterIndex === index);
      });
      markers.forEach(function (marker, markerIndex) {
        marker.classList.toggle("is-active", markerIndex === index);
      });
    }

    setActive(0);
    if (reduced || !("IntersectionObserver" in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      var visible = entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
      if (!visible) return;
      setActive(chapters.indexOf(visible.target));
    }, { threshold: [0.35, 0.55, 0.7], rootMargin: "-10% 0px -20% 0px" });

    chapters.forEach(function (chapter) {
      observer.observe(chapter);
    });
  }

  function initSpotlightScrollMotion() {
    if (reduced || window.innerWidth < 1180) return;
    var copy = $(".spotlight__copy");
    var media = $(".spotlight__media");
    if (!copy || !media) return;

    window.addEventListener("scroll", function () {
      var rect = copy.getBoundingClientRect();
      var progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) /
        (window.innerHeight + rect.height)));
      copy.style.setProperty("--spotlight-progress", progress.toFixed(3));
    }, { passive: true });
  }

  function init() {
    initScrollProgress();
    initMobileMenuSequence();
    initImageMotion();
    initHeroParallax();
    initMediaParallax();
    initMagneticButtons();
    initCursorFollower();
    initActiveNav();
    initDestinationRail();
    initJourney();
    initSpotlightScrollMotion();
    initPageTransition();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
