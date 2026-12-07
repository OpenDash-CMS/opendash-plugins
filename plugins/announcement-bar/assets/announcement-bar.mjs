(function () {
  var bars = document.querySelectorAll("[data-od-ann-bar]");
  if (!bars || bars.length === 0) return;

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_err) {
      // Ignore storage failures in restricted browser modes.
    }
  }

  for (var i = 0; i < bars.length; i++) {
    (function (bar) {
      var rev = bar.getAttribute("data-od-ann-rev") || "1";
      var key = "od_ann_dismissed_v" + rev;
      if (storageGet(key) === "1") {
        bar.setAttribute("hidden", "");
        return;
      }
      var btn = bar.querySelector("[data-od-ann-close]");
      if (!btn) return;
      btn.addEventListener("click", function () {
        storageSet(key, "1");
        bar.setAttribute("hidden", "");
      });
    })(bars[i]);
  }
})();
