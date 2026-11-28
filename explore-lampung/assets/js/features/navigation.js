(function () {
  "use strict";

  var app = window.EL_APP;
  if (!app) throw new Error("Explore Lampung core did not load.");
  var data = app.data;
  var doc = app.doc;
  var state = app.state;
  var $ = app.$;
  var $$ = app.$$;
  var esc = app.esc;
  var formatDate = app.formatDate;
  var todayISO = app.todayISO;

  /* Header */

  function initHeader() {
    var header = $("#site-header");
    if (!header) return;

    var apply = function () {
      var y = window.scrollY || doc.documentElement.scrollTop;
      header.classList.toggle("is-stuck", y > 8);
      header.classList.toggle("is-compact", y > 96);
      header.classList.toggle("is-at-hero", y < 80);
    };

    apply();
    window.addEventListener("scroll", apply, { passive: true });
  }

  /* Mobile navigation */

  function initMobileNav() {
    var toggle = $("#menu-toggle");
    var panel = $("#mobile-nav");
    if (!toggle || !panel) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    $$("a", panel).forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true") return;
      setOpen(false);
      toggle.focus();
    });

    // The panel only exists below the desktop breakpoint; leaving it open while
    // the viewport grows would leave a stray panel above the header.
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024) setOpen(false);
    });
  }

  /* Destination dropdown */

  function initNavDropdown() {
    var drop = $("#nav-drop");
    if (!drop) return;

    $$("a", drop).forEach(function (link) {
      link.addEventListener("click", function () {
        drop.open = false;
      });
    });

    doc.addEventListener("click", function (event) {
      if (!drop.open) return;
      if (!drop.contains(event.target)) drop.open = false;
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drop.open) {
        drop.open = false;
        var summary = $("summary", drop);
        if (summary) summary.focus();
      }
    });
  }


  app.initHeader = initHeader;
  app.initMobileNav = initMobileNav;
  app.initNavDropdown = initNavDropdown;
})();
