// Theme switcher: swaps the theme stylesheet and remembers the reader's choice.
(function () {
  var THEMES = ["mac", "pdp", "nordic"];
  var link = document.getElementById("theme-css");

  function current() {
    var m = link.href.match(/([^/]+)\.css$/);
    return m ? m[1] : THEMES[0];
  }

  function apply(t) {
    if (THEMES.indexOf(t) < 0) return;
    link.href = link.href.replace(/[^/]+\.css$/, t + ".css");
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch (e) {}
    document.querySelectorAll("[data-theme]").forEach(function (b) {
      if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", String(b.dataset.theme === t));
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-theme]");
    if (b) apply(b.dataset.theme);
  });

  // Sync the buttons with whatever the head script picked.
  apply(current());

  // The 1-bit theme shows a menu-bar clock.
  var clock = document.querySelector(".clock");
  if (clock) {
    var tick = function () {
      var d = new Date();
      clock.textContent = d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
    };
    tick(); setInterval(tick, 30000);
  }
})();
