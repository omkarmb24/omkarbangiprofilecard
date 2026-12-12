/* ==========================================================
   Profile card script: share button (native share sheet,
   copy-link fallback)
   ========================================================== */
(function () {
  "use strict";

  var toast = document.getElementById("toast");
  var toastTimer;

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
})();
EOF
