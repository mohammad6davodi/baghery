/* برش بتن — main.js
   1. منوی اصلی و Dropdown خدمات   2. سال فوتر   3. فیلتر نمونه‌کارها */
(function () {
  "use strict";

  var CLS = {
    navOpen: "header__navigation--open",
    toggleOpen: "header__toggle--open",
    dropdownOpen: "header__dropdown--open",
    dropdownToggleOpen: "header__dropdown-toggle--open",
    callBarHidden: "call-bar--hidden"
  };

  var menuButton = document.querySelector(".header__toggle");
  var navigation = document.querySelector(".header__navigation");
  var items = Array.prototype.slice.call(document.querySelectorAll(".header__menu-item--dropdown"));
  var callBar = document.querySelector(".call-bar");
  var desktop = window.matchMedia("(min-width: 961px)");

  /* ---------- 1. منو ---------- */
  function parts(item) {
    return {
      toggle: item.querySelector(".header__dropdown-toggle"),
      list: item.querySelector(".header__dropdown")
    };
  }

  function isOpen(item) {
    return parts(item).list.classList.contains(CLS.dropdownOpen);
  }

  function setDropdown(item, open) {
    var p = parts(item);
    p.list.classList.toggle(CLS.dropdownOpen, open);
    p.toggle.classList.toggle(CLS.dropdownToggleOpen, open);
    p.toggle.setAttribute("aria-expanded", String(open));
    if (!open) item.dataset.pinned = "";
  }

  function closeDropdowns(except) {
    items.forEach(function (item) {
      if (item !== except) setDropdown(item, false);
    });
  }

  function setMenu(open) {
    if (!menuButton || !navigation) return;
    navigation.classList.toggle(CLS.navOpen, open);
    menuButton.classList.toggle(CLS.toggleOpen, open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
    if (callBar) callBar.classList.toggle(CLS.callBarHidden, open);
    if (!open) closeDropdowns();
  }

  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
  }

  items.forEach(function (item) {
    var toggle = parts(item).toggle;
    var timer;

    toggle.addEventListener("click", function () {
      var open = isOpen(item);
      if (desktop.matches) {
        /* دسکتاپ: کلیک روی منوی بازشده با Hover آن را ثابت می‌کند؛ کلیک بعدی می‌بندد. */
        if (open && item.dataset.pinned !== "1") {
          item.dataset.pinned = "1";
        } else if (open) {
          setDropdown(item, false);
        } else {
          setDropdown(item, true);
          item.dataset.pinned = "1";
        }
      } else {
        closeDropdowns(item);
        setDropdown(item, !open);
      }
    });

    item.addEventListener("mouseenter", function () {
      if (!desktop.matches) return;
      clearTimeout(timer);
      closeDropdowns(item);
      setDropdown(item, true);
    });

    item.addEventListener("mouseleave", function () {
      if (!desktop.matches || item.dataset.pinned === "1") return;
      timer = setTimeout(function () { setDropdown(item, false); }, 140);
    });

    item.addEventListener("focusin", function () {
      if (!desktop.matches) return;
      clearTimeout(timer);
      setDropdown(item, true);
    });

    item.addEventListener("focusout", function (e) {
      if (desktop.matches && !item.contains(e.relatedTarget)) setDropdown(item, false);
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".header__menu-item--dropdown")) closeDropdowns();
    if (navigation && navigation.classList.contains(CLS.navOpen) && !e.target.closest(".header")) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = items.filter(isOpen)[0];
    if (open) {
      var hadFocus = open.contains(document.activeElement);
      setDropdown(open, false);
      if (hadFocus) parts(open).toggle.focus();
      return;
    }
    if (navigation && navigation.classList.contains(CLS.navOpen)) {
      setMenu(false);
      menuButton.focus();
    }
  });

  function resetMenus() { setMenu(false); closeDropdowns(); }
  if (desktop.addEventListener) desktop.addEventListener("change", resetMenus);
  else if (desktop.addListener) desktop.addListener(resetMenus);

  /* ---------- 2. سال جاری (شمسی) ---------- */
  try {
    var year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = year; });
  } catch (err) { /* مقدار پیش‌فرض HTML باقی می‌ماند */ }

  /* ---------- 3. فیلتر نمونه‌کارها ---------- */
  var chips = document.querySelectorAll("[data-filter]");
  if (chips.length) {
    var cards = document.querySelectorAll("[data-cat]");
    var status = document.getElementById("filter-status");

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var filter = chip.getAttribute("data-filter");
        var shown = 0;
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
        cards.forEach(function (card) {
          var show = filter === "all" || card.getAttribute("data-cat") === filter;
          card.hidden = !show;
          if (show) shown++;
        });
        if (status) {
          var fa = function (n) { return n.toLocaleString("fa-IR"); };
          status.textContent = "نمایش " + fa(shown) + " از " + fa(cards.length) + " نمونه‌کار";
        }
      });
    });
  }
})();
