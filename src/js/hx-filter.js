// Home option C: the topic tiles filter the catalogue in place. Without JS they link to topic pages.
(function () {
  var tiles = document.querySelectorAll("[data-hx-filter]");
  var items = document.querySelectorAll(".hx-grid .hx-item");
  var head = document.querySelector(".hxC-h");
  var all = document.querySelector(".hxC-all");
  var total = items.length;
  function show(id) {
    var n = 0;
    items.forEach(function (it) { var on = !id || it.dataset.topic === id; it.hidden = !on; if (on) n++; });
    tiles.forEach(function (t) { if (t.classList.contains("hxC-tile")) t.setAttribute("aria-pressed", String(t.dataset.hxFilter === id)); });
    var tile = id && document.querySelector('.hxC-tile[data-hx-filter="' + id + '"] .hxC-nm');
    head.innerHTML = (tile ? tile.textContent : "All projects") + " <span>(" + (id ? n : total) + ")</span>";
    all.hidden = !id;
  }
  tiles.forEach(function (t) {
    t.setAttribute("role", "button");
    t.addEventListener("click", function (e) {
      e.preventDefault();
      var id = t.dataset.hxFilter;
      show(t.getAttribute("aria-pressed") === "true" ? "" : id);
      history.replaceState(null, "", id && t.getAttribute("aria-pressed") === "true" ? "#" + id : location.pathname);
    });
  });
  var h = location.hash.slice(1);
  show(document.querySelector('.hxC-tile[data-hx-filter="' + h + '"]') ? h : "");
})();
