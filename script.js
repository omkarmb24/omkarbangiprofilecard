/* ==========================================================
   Profile card scripts
   1) Switch between mobile screens (QR / links)
   2) Share button (native share sheet, copy-link fallback)
   ========================================================== */
(function () {
  "use strict";

  var app = document.getElementById("app");
  var dots = document.querySelectorAll(".dot");
  var toast = document.getElementById("toast");
  var current = 0;
  var MAX = 1;
  var toastTimer;

  /* ---------- Screens ---------- */
  function goTo(index) {
    current = Math.max(0, Math.min(MAX, index));
    app.setAttribute("data-screen", current);
    dots.forEach(function (dot, i) {
      var active = i === current;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-goto]").forEach(function (el) {
    el.addEventListener("click", function () {
      goTo(Number(el.getAttribute("data-goto")));
    });
  });

  // Swipe up / down (mobile)
  var startY = null;
  var startX = null;
  var screens = document.getElementById("screens");

  screens.addEventListener("touchstart", function (e) {
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
  }, { passive: true });

  screens.addEventListener("touchend", function (e) {
    if (startY === null) return;
    var dy = e.changedTouches[0].clientY - startY;
    var dx = e.changedTouches[0].clientX - startX;
    startY = startX = null;
    if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx)) return;

    // Only change screen if the current one is not scrollable in that direction
    var screen = current === 0 ? document.getElementById("screen-qr") : document.getElementById("screen-links");
    var atTop = screen.scrollTop <= 0;
    var atBottom = screen.scrollTop + screen.clientHeight >= screen.scrollHeight - 2;
    if (dy < 0 && atBottom) goTo(current + 1);
    if (dy > 0 && atTop) goTo(current - 1);
  }, { passive: true });

  // Keyboard arrows
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") goTo(current + 1);
    if (e.key === "ArrowUp") goTo(current - 1);
  });

  goTo(0);

  /* ---------- Share ---------- */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  function copyFallback(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(url).then(function () {
        showToast("Link copied");
      });
    }
    var input = document.createElement("input");
    input.value = url;
    document.body.appendChild(input);
    input.select();
    try { document.execCommand("copy"); showToast("Link copied"); }
    catch (err) { showToast("Could not copy the link"); }
    document.body.removeChild(input);
    return Promise.resolve();
  }

  document.querySelectorAll("[data-share]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var data = {
        title: document.title,
        text: "Check out my profile",
        url: window.location.href
      };
      if (navigator.share) {
        navigator.share(data).catch(function (err) {
          if (err && err.name !== "AbortError") copyFallback(data.url);
        });
      } else {
        copyFallback(data.url);
      }
    });
  });

  /* Switching from web to mobile width: reset to screen 1 */
  var mq = window.matchMedia("(min-width: 768px)");
  var onChange = function () { goTo(0); };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
  else if (mq.addListener) mq.addListener(onChange);
})();
