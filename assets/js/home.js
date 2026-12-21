/* Home page: sidebar of categories, a featured tool, and sections of tool tiles. */
(function () {
  "use strict";
  var list = T.$("#list"), search = T.$("#search"), filters = T.$("#filters"), empty = T.$("#empty");
  var nav = T.$("#nav"), feature = T.$("#feature"), recentBox = T.$("#recent");
  var SHELF_MAX = 6;
  var current = T.params().get("category") || "all";
  if (current !== "all" && !T.categoryById(current)) current = "all";

  function countIn(id) { return TOOLS.filter(function (t) { return id === "all" || t.category === id; }).length; }

  /* ----- Sidebar (wide screens) and chips (phones) share one state ----- */
  nav.innerHTML = [{ id: "all", name: "All Tools", icon: "menu" }].concat(CATEGORIES).map(function (c) {
    return '<a class="nav-row" href="?category=' + c.id + '" data-value="' + c.id + '">' + T.icon(c.icon) +
      "<span>" + T.esc(c.name) + '</span><span class="count">' + countIn(c.id) + "</span></a>";
  }).join("");
  filters.innerHTML = '<button data-value="all">All</button>' + CATEGORIES.map(function (c) {
    return '<button data-value="' + c.id + '">' + T.esc(c.name) + "</button>";
  }).join("");
  var group = T.toggleGroup(filters, function (v) { choose(v, true); }, current);

  function choose(v, fromChips) {
    current = v;
    T.$$(".nav-row[data-value]", nav).forEach(function (a) {
      if (a.getAttribute("data-value") === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (!fromChips) group.select(v, true);
    try { history.replaceState(null, "", v === "all" ? location.pathname : "?category=" + v); } catch (e) { /* file: pages */ }
    render();
    window.scrollTo(0, 0);
  }
  nav.addEventListener("click", function (e) {
    var a = e.target.closest(".nav-row[data-value]");
    if (!a) return;
    e.preventDefault();
    choose(a.getAttribute("data-value"));
  });

  /* ----- Featured tools ----- */
  var slide = 0, dir = 1;
  function go(step) { dir = step < 0 ? -1 : 1; slide = (slide + featured.length + step) % featured.length; drawFeature(); }
  var featured = (window.FEATURED || []).filter(function (f) { return T.toolById(f.id); });
  function drawFeature() {
    if (!featured.length) { feature.hidden = true; return; }
    feature.style.setProperty("--dir", dir);
    /* The redraw replaces the buttons, so put focus back on the one with the same name. */
    var had = feature.contains(document.activeElement) && document.activeElement.getAttribute("aria-label");
    fitHeight();
    feature.classList.remove("feature-swap"); void feature.offsetWidth; feature.classList.add("feature-swap");
    feature.innerHTML = slideHTML(slide);
    if (had) { var back = feature.querySelector('[aria-label="' + had.replace(/["\\]/g, "\\$&") + '"]'); if (back) back.focus(); }
    feature.classList.toggle("feature-moving", !stopped && featured.length > 1);
    focused = feature.contains(document.activeElement) && keyFocus(document.activeElement);
    held = hovered || focused;
    restart();
  }

  function slideHTML(n) {
    var f = featured[n], t = T.toolById(f.id), href = T.toolHref(t);
    return '<div class="feature-art">' + T.toolIcon(t, 128) + "</div>" +
      '<div class="feature-text">' +
        '<p class="feature-line">Featured · ' + T.esc(f.line) + "</p>" +
        '<h2 class="feature-title"><a href="' + href + '">' + T.esc(t.name) + "</a></h2>" +
        '<p class="feature-sub">' + T.esc(t.summary) + "</p>" +
        '<ul class="feature-facts">' + (f.facts || []).map(function (x) { return "<li>" + T.esc(x) + "</li>"; }).join("") + "</ul>" +
      "</div>" +
      '<div class="feature-actions">' +
        '<a class="btn pill suggested" href="' + href + '">Open</a>' +
        (f.more ? '<a class="btn pill" href="' + href.replace(/\?.*$/, "") + f.more.query + '">' + T.esc(f.more.label) + "</a>" : "") +
      "</div>" +
      '<div class="feature-pager">' +
        '<button class="btn flat icon-only" data-step="-1" title="Previous" aria-label="Previous">' + T.icon("go-previous") + "</button>" +
        featured.map(function (x, i) { return '<button class="dot" data-slide="' + i + '" aria-label="' + T.esc(T.toolById(x.id).name) + '"' + (i === n ? ' aria-current="true"' : "") + "></button>"; }).join("") +
        '<button class="btn flat icon-only" data-step="1" title="Next" aria-label="Next">' + T.icon("go-next") + "</button>" +
        '<button class="btn flat icon-only feature-play" data-play title="' + playLabel() + '" aria-label="' + playLabel() + '" aria-pressed="' + (stopped ? "true" : "false") + '">' + T.icon(stopped ? "play" : "pause") + "</button>" +
      "</div>";
  }

  /* Keep the panel as tall as its tallest slide, so the tools below do not jump as it moves.
     Measured again only when the panel's width changes. */
  var fitWidth = -1;
  function fitHeight() {
    var w = feature.clientWidth;
    if (!w || w === fitWidth || featured.length < 2) return;
    fitWidth = w; feature.style.minHeight = "";
    var tallest = 0;
    for (var i = 0; i < featured.length; i++) { feature.innerHTML = slideHTML(i); tallest = Math.max(tallest, feature.offsetHeight); }
    feature.style.minHeight = tallest + "px";
  }
  var fitTimer = 0;
  function refit(force) {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(function () {
      if (feature.hidden || (!force && feature.clientWidth === fitWidth)) return;
      fitWidth = -1; drawFeature();
    }, 150);
  }
  if (window.ResizeObserver) new ResizeObserver(function () { refit(false); }).observe(feature);
  else window.addEventListener("resize", function () { refit(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { refit(true); });

  /* Move to the next featured tool every few seconds. The pause button stops it for good on this
     device; pointing at the panel, focusing inside it or leaving the tab only holds it. With reduced
     motion on, it starts stopped, and the play button can still turn it on. */
  var EVERY = 6000, timer = 0, held = false, hovered = false, focused = false;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saved = null; try { saved = localStorage.getItem("peti-feature-auto"); } catch (e) {}
  var stopped = saved ? saved === "off" : !!reduce;
  function playLabel() { return stopped ? "Play the slides" : "Pause the slides"; }
  function restart() {
    clearTimeout(timer);
    if (stopped || held || featured.length < 2) return;
    timer = setTimeout(function () {
      if (feature.hidden || document.hidden) { restart(); return; }
      go(1);
    }, EVERY);
  }
  /* Only a mouse over the panel or keyboard focus in it holds the slides. A tap on a phone sends
     mouse and focus events too, and those must not hold the slides for good. */
  function keyFocus(el) { try { return el.matches(":focus-visible"); } catch (e) { return true; } }
  function sync() { var on = hovered || focused; feature.classList.toggle("feature-held", on); if (on !== held) { held = on; restart(); } }
  feature.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovered = true; sync(); } });
  feature.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hovered = false; sync(); } });
  feature.addEventListener("focusin", function (e) { focused = keyFocus(e.target); sync(); });
  feature.addEventListener("focusout", function (e) { if (!feature.contains(e.relatedTarget)) { focused = false; sync(); } });
  document.addEventListener("visibilitychange", restart);
  feature.addEventListener("click", function (e) {
    var p = e.target.closest("[data-play]");
    if (p) {
      stopped = !stopped;
      try { localStorage.setItem("peti-feature-auto", stopped ? "off" : "on"); } catch (err) {}
      p.innerHTML = T.icon(stopped ? "play" : "pause");
      p.title = playLabel(); p.setAttribute("aria-label", playLabel()); p.setAttribute("aria-pressed", stopped ? "true" : "false");
      feature.classList.toggle("feature-moving", !stopped && featured.length > 1);
      restart(); return;
    }
    var b = e.target.closest("[data-step],[data-slide]");
    if (!b) return;
    if (b.hasAttribute("data-slide")) { var to = +b.getAttribute("data-slide"); if (to === slide) return; dir = to < slide ? -1 : 1; slide = to; drawFeature(); }
    else go(+b.getAttribute("data-step"));
  });
  feature.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") go(e.key === "ArrowLeft" ? -1 : 1);
  });
  /* Swipe left or right on a phone to see the next featured tool. A tap still opens links. */
  var sx = null, sy = 0, st = 0;
  feature.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
  }, { passive: true });
  feature.addEventListener("touchend", function (e) {
    if (sx === null || featured.length < 2) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 800) go(dx < 0 ? 1 : -1);
  });

  /* ----- Sections of tiles ----- */
  function matches(t, q) {
    if (!q) return true;
    var hay = (t.name + " " + t.summary + " " + (t.keywords || "") + " " + T.categoryById(t.category).name).toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  var tileN = 0, query = "";
  /* Marks the searched words in a tool's name, so it is clear why it matched. */
  function marked(text) {
    var out = T.esc(text);
    if (!query) return out;
    query.split(/\s+/).filter(Boolean).forEach(function (w) {
      var re = new RegExp("(" + T.esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      out = out.replace(/(<[^>]*>)|([^<]+)/g, function (m, tag, txt) { return tag || txt.replace(re, "<mark>$1</mark>"); });
    });
    return out;
  }
  function tile(t) {
    return '<a class="tile" href="' + T.toolHref(t) + '" style="--i:' + Math.min(tileN++, 24) + '">' +
      '<span class="tile-art">' + T.toolIcon(t, 56) + "</span>" +
      '<span class="tile-name">' + marked(t.name) + "</span>" +
      '<span class="tile-sub">' + T.esc(t.summary) + "</span></a>";
  }
  function shelf(title, sub, tools, id, limit) {
    var more = limit && tools.length > limit ? '<button class="btn flat shelf-more" type="button" data-see="' + id + '">See All ' + tools.length + "</button>" : "";
    return '<section class="shelf"' + (id ? ' id="shelf-' + id + '"' : "") + '><div class="shelf-head"><h2 class="shelf-title">' + T.esc(title) + "</h2>" +
      (sub ? '<p class="shelf-sub">' + T.esc(sub) + "</p>" : "") + more + "</div>" +
      '<div class="tiles">' + (more ? tools.slice(0, limit) : tools).map(tile).join("") + "</div></section>";
  }
  /* Jump Back In: a short list beside the featured tool on wide screens, a row of icons on phones. */
  function drawRecent(r) {
    recentBox.hidden = !r.length;
    if (!r.length) { recentBox.innerHTML = ""; return; }
    recentBox.innerHTML = '<div class="recent-head"><h2 class="heading" id="recent-title">Jump Back In</h2><p class="caption dim-label">Tools you opened on this device</p></div>' +
      '<div class="recent-list">' + r.slice(0, 4).map(function (t) {
        var c = T.categoryById(t.category);
        return '<a class="recent-row" href="' + T.toolHref(t) + '">' + T.toolIcon(t, 40) + '<span class="recent-text"><span class="recent-name">' + T.esc(t.name) + '</span><span class="recent-sub">' + T.esc(c ? c.name : "") + "</span></span>" + T.icon("go-next", "recent-chev") + "</a>";
      }).join("") + "</div>";
  }
  /* When nothing matches: say what was searched, and offer the tools that match some of its words. */
  function drawEmpty(q) {
    T.$("#empty-title").textContent = "No tool matches “" + search.value.trim() + "”";
    var words = q.split(/\s+/).filter(function (w) { return w.length > 2; });
    var scored = TOOLS.map(function (t) {
      var hay = (t.name + " " + t.summary + " " + (t.keywords || "")).toLowerCase();
      return { t: t, n: words.filter(function (w) { return hay.indexOf(w) >= 0 || hay.indexOf(w.slice(0, -1)) >= 0; }).length };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
    T.$("#empty-text").textContent = scored.length ? "Try one or two words. These tools come close:" : "Try one or two words, such as “pdf” or “photo”.";
    T.$("#empty-suggest").innerHTML = scored.length ? '<div class="tiles">' + scored.map(function (x) { return tile(x.t); }).join("") + "</div>" : "";
  }
  function recent() {
    var ids = [];
    try { ids = JSON.parse(localStorage.getItem("toolbox:recent") || "[]"); } catch (e) { /* ignore */ }
    return ids.map(T.toolById).filter(Boolean).slice(0, 6);
  }

  function render() {
    var q = search.value.trim().toLowerCase();
    var html = "", count = 0; tileN = 0; query = q;
    feature.hidden = !!q || current !== "all" || !featured.length;
    if (!feature.hidden) drawFeature();
    drawRecent(!q && current === "all" ? recent() : []);
    var limit = !q && current === "all" ? SHELF_MAX : 0;
    CATEGORIES.forEach(function (c) {
      if (current !== "all" && current !== c.id) return;
      var tools = TOOLS.filter(function (t) { return t.category === c.id && matches(t, q); });
      if (!tools.length) return;
      count += tools.length;
      html += shelf(c.name, c.blurb, tools, c.id, limit);
    });
    list.innerHTML = html;
    empty.hidden = count > 0;
    if (!count) drawEmpty(q);
    T.setSubtitle(count ? count + " tool" + (count === 1 ? "" : "s") : "No tools");
  }
  list.addEventListener("click", function (e) {
    var b = e.target.closest("[data-see]");
    if (b) choose(b.getAttribute("data-see"));
  });
  T.$("#browse-all").addEventListener("click", function () { search.value = ""; choose("all"); });

  search.addEventListener("input", render);
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); search.focus(); search.select(); }
    if (e.key === "Escape" && document.activeElement === search) { search.value = ""; render(); }
  });
  document.addEventListener("DOMContentLoaded", function () {
    var b = T.$("#search-toggle");
    if (b) b.addEventListener("click", function () { search.focus(); search.select(); });
  });
  choose(current);
})();
