// Theme switcher. Every theme stylesheet is already in the page (see base.njk); switching just
// changes which one is active, so it works offline once the page has loaded. On a slow or
// dropped connection it keeps the current theme on screen until the new one has arrived,
// retries a failed stylesheet once, and tells the reader if it still can't load.
(function () {
  var root = document.documentElement;
  var WAIT_MS = 20000;
  var links = {};
  document.querySelectorAll("link[data-theme-css]").forEach(function (l) { links[l.dataset.themeCss] = l; });
  var pending = null;

  function buttons() { return document.querySelectorAll("button[data-theme]"); }

  function state(l) {
    if (l.dataset.state) return l.dataset.state;
    try { if (l.sheet && l.sheet.cssRules) return "ok"; } catch (e) { if (l.sheet) return "ok"; }
    return "loading";
  }

  function show(id) {
    Object.keys(links).forEach(function (k) { links[k].media = k === id ? "all" : "not all"; });
    root.dataset.theme = id;
    root.classList.remove("theme-wait");
    sync();
  }

  function sync() {
    buttons().forEach(function (b) {
      var id = b.dataset.theme;
      b.setAttribute("aria-pressed", String(id === root.dataset.theme));
      if (id === pending) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy");
    });
  }

  function save(id) { try { localStorage.setItem("theme", id); } catch (e) {} }

  // Replaces a failed stylesheet with a fresh request that skips the cache.
  function refetch(id) {
    var old = links[id], l = old.cloneNode(false);
    l.href = old.href.replace(/[?&]retry=\d+/, "") + (old.href.indexOf("?") < 0 ? "?" : "&") + "retry=" + Date.now();
    l.media = "not all";
    l.removeAttribute("data-state");
    l.addEventListener("load", function () { l.dataset.state = "ok"; });
    l.addEventListener("error", function () { l.dataset.state = "failed"; });
    old.parentNode.replaceChild(l, old);
    links[id] = l;
  }

  // Calls back with true once theme `id` has loaded, or false if it failed or took too long.
  function whenLoaded(id, cb) {
    var l = links[id], s = state(l);
    if (s !== "loading") return cb(s === "ok");
    var done = false, timer = setTimeout(function () { finish(false); }, WAIT_MS);
    function finish(ok) {
      if (done) return;
      done = true;
      if (links[id] !== l) return; // stylesheet was replaced by a retry; that request reports instead clearTimeout(timer);
      l.removeEventListener("load", onLoad); l.removeEventListener("error", onErr);
      cb(ok);
    }
    function onLoad() { finish(true); }
    function onErr() { finish(false); }
    l.addEventListener("load", onLoad);
    l.addEventListener("error", onErr);
  }

  function select(id, tries) {
    if (!links[id]) return;
    tries = tries || 0;
    pending = id === root.dataset.theme ? null : id;
    sync();
    if (!pending) return;
    whenLoaded(id, function (ok) {
      if (pending !== id) return; // the reader picked another theme meanwhile
      if (ok) { pending = null; show(id); return; }
      if (tries < 1) { refetch(id); select(id, tries + 1); return; }
      pending = null; sync();
      var b = document.querySelector('button[data-theme="' + id + '"]');
      if (b) { b.classList.add("failed"); b.title = "Couldn't load this theme. Tap to try again."; }
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-theme]");
    if (!b) return;
    var id = b.dataset.theme;
    b.classList.remove("failed"); b.removeAttribute("title");
    if (links[id] && state(links[id]) === "failed") refetch(id);
    save(id);
    root.dataset.themeWant = id;
    select(id);
  });

  // If the saved theme was slow on first load, the default is showing: switch once it arrives.
  var want = root.dataset.themeWant;
  if (want && want !== root.dataset.theme) select(want);
  sync();

  // Keep in step when the page comes back from the back/forward cache or another tab changes theme.
  function resync() {
    var t = null; try { t = localStorage.getItem("theme"); } catch (e) {}
    if (t && links[t] && t !== root.dataset.theme && t !== pending) select(t);
  }
  window.addEventListener("pageshow", function (e) { if (e.persisted) resync(); });
  window.addEventListener("storage", function (e) { if (e.key === "theme") resync(); });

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
