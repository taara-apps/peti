/* Peti page grid: shows the pages of one or more PDFs as small pictures you can
   pick, turn, remove and drag into a new order. Used by the PDF tools. */
(function () {
  "use strict";
  var T = window.T;
  var COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

  function PdfPages(el, opts) {
    opts = opts || {};
    var self = this;
    this.el = el; this.opts = opts; this.files = []; this.pages = []; this.libs = null;
    el.classList.add("page-grid");
    if (opts.select) el.classList.add("selectable");
    el.addEventListener("click", function (e) { self._click(e); });
    this._dragSetup();
    this._queue = Promise.resolve();
  }
  PdfPages.prototype.libsReady = function () {
    if (!this.libs) this.libs = Promise.all([T.loadPdfJs(), T.loadScript("vendor/pdf-lib.min.js")]).then(function (r) { return { pdfjs: r[0], L: window.PDFLib }; });
    return this.libs;
  };
  /* Opens a PDF and adds all its pages at the end. Resolves with the file's record. */
  PdfPages.prototype.addFile = function (file) {
    var self = this, rec = { name: file.name, size: file.size, color: COLORS[this.files.length % COLORS.length], id: this.files.length };
    this.files.push(rec);
    return Promise.all([this.libsReady(), T.readArrayBuffer(file)]).then(function (r) {
      rec.buf = r[1];
      return r[0].L.PDFDocument.load(rec.buf.slice(0), { ignoreEncryption: true }).then(function (doc) {
        rec.lib = doc; rec.count = doc.getPageCount(); rec.locked = doc.isEncrypted;
        return r[0].pdfjs.getDocument({ data: new Uint8Array(rec.buf.slice(0)) }).promise;
      });
    }).then(function (pdf) {
      rec.pdf = pdf;
      for (var i = 0; i < rec.count; i++) {
        var sz = rec.lib.getPage(i).getSize(), base = rec.lib.getPage(i).getRotation().angle || 0;
        self.pages.push({ file: rec, index: i, rot: 0, base: base, sel: false, w: sz.width, h: sz.height });
      }
      self.render(); self._thumbs(rec);
      return rec;
    }, function (err) { rec.error = true; self.files.splice(self.files.indexOf(rec), 1); throw err; });
  };
  PdfPages.prototype.addBlank = function (at) {
    var ref = this.pages[Math.max(0, Math.min(this.pages.length - 1, at - 1))], turned = ref && (ref.base + ref.rot) % 180;
    var w = ref ? (turned ? ref.h : ref.w) : 595.28, h = ref ? (turned ? ref.w : ref.h) : 841.89;
    var p = { blank: true, rot: 0, base: 0, sel: false, w: w, h: h };
    this.pages.splice(at == null ? this.pages.length : at, 0, p); this.render(); this._changed();
  };
  /* Draws the small pictures one after another, so a long PDF does not freeze the page. */
  PdfPages.prototype._thumbs = function (rec) {
    var self = this;
    this._queue = this._queue.then(function () {
      var i = 0;
      function next() {
        if (i >= rec.count || rec.gone) return Promise.resolve();
        var idx = i++;
        return rec.pdf.getPage(idx + 1).then(function (pg) {
          var vp1 = pg.getViewport({ scale: 1, rotation: 0 }), s = 180 / Math.max(vp1.width, vp1.height), vp = pg.getViewport({ scale: s, rotation: 0 });
          var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
          var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
          return pg.render({ canvasContext: x, viewport: vp }).promise.then(function () {
            rec.thumbs = rec.thumbs || []; rec.thumbs[idx] = c;
            self.pages.forEach(function (p) { if (p.file === rec && p.index === idx && p.card) self._paintThumb(p); });
          });
        }).catch(function () {}).then(next);
      }
      return next();
    });
    return this._queue;
  };
  PdfPages.prototype.whenDrawn = function () { return this._queue; };
  PdfPages.prototype._paintThumb = function (p) {
    var box = p.card.querySelector(".pg-img"), src = p.blank ? null : (p.file.thumbs || [])[p.index];
    box.innerHTML = "";
    var r = ((p.base + p.rot) % 360 + 360) % 360, sw = r % 180 ? p.h : p.w, sh = r % 180 ? p.w : p.h, s = 150 / Math.max(sw, sh);
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
    var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    if (src) {
      x.save(); x.translate(c.width / 2, c.height / 2); x.rotate(r * Math.PI / 180);
      var dw = (r % 180 ? c.height : c.width), dh = (r % 180 ? c.width : c.height);
      x.drawImage(src, -dw / 2, -dh / 2, dw, dh); x.restore();
    } else if (!p.blank) { box.classList.add("loading"); }
    box.appendChild(c);
  };
  PdfPages.prototype.render = function () {
    var self = this, multi = this.files.length > 1;
    this.el.innerHTML = "";
    this.pages.forEach(function (p, n) {
      var card = document.createElement("div"); card.className = "pg-card" + (p.sel ? " selected" : ""); card.setAttribute("data-n", n);
      card.innerHTML = '<div class="pg-img"></div><div class="pg-foot"><span class="pg-num"></span>' +
        (self.opts.edit ? '<span class="pg-tools"><button type="button" class="btn flat icon-only small" data-act="rot" title="Turn right" aria-label="Turn right">' + T.icon("refresh") + '</button><button type="button" class="btn flat icon-only small" data-act="del" title="Remove page" aria-label="Remove page">' + T.icon("trash") + "</button></span>" : "") + "</div>" +
        (self.opts.select ? '<span class="pg-check" aria-hidden="true">' + T.icon("check") + "</span>" : "") + '<span class="pg-tag" hidden></span>';
      var label = p.blank ? "Blank" : (multi ? '<i class="pg-dot" style="background:' + p.file.color + '"></i>' : "") + (p.index + 1);
      card.querySelector(".pg-num").innerHTML = (self.opts.numberBy === "position" ? (n + 1) + (p.blank ? " · Blank" : "") : label);
      card.querySelector(".pg-num").title = p.blank ? "Blank page" : p.file.name + ", page " + (p.index + 1);
      if (self.opts.edit) card.setAttribute("draggable", "true");
      p.card = card; self.el.appendChild(card); self._paintThumb(p);
    });
    if (this.opts.onRender) this.opts.onRender(this);
  };
  PdfPages.prototype.tag = function (n, text, color) {
    var p = this.pages[n]; if (!p || !p.card) return; var t = p.card.querySelector(".pg-tag");
    t.hidden = !text; t.textContent = text || ""; t.style.background = color || "";
  };
  PdfPages.prototype._changed = function () { if (this.opts.onChange) this.opts.onChange(this); };
  PdfPages.prototype._click = function (e) {
    var card = e.target.closest(".pg-card"); if (!card) return;
    var n = +card.getAttribute("data-n"), p = this.pages[n], act = e.target.closest("[data-act]");
    if (act) {
      if (act.getAttribute("data-act") === "rot") { p.rot = (p.rot + 90) % 360; this._paintThumb(p); }
      if (act.getAttribute("data-act") === "del") { this.pages.splice(n, 1); this.render(); }
      this._changed(); return;
    }
    if (this.opts.select) {
      if (e.shiftKey && this._last != null) { var a = Math.min(this._last, n), b = Math.max(this._last, n), v = !p.sel; for (var i = a; i <= b; i++) this.pages[i].sel = v; }
      else p.sel = !p.sel;
      this._last = n; this.pages.forEach(function (q) { if (q.card) q.card.classList.toggle("selected", !!q.sel); });
      if (this.opts.onSelect) this.opts.onSelect(this);
    }
  };
  /* Drag to reorder: works with a mouse, a pen or a finger. */
  PdfPages.prototype._dragSetup = function () {
    var self = this, drag = null;
    this.el.addEventListener("dragstart", function (e) { e.preventDefault(); });
    this.el.addEventListener("pointerdown", function (e) {
      if (!self.opts.edit || e.button > 0 || e.target.closest("button")) return;
      var card = e.target.closest(".pg-card"); if (!card) return;
      drag = { card: card, from: +card.getAttribute("data-n"), x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    });
    window.addEventListener("pointermove", function (e) {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      if (!drag.moved) { drag.moved = true; drag.card.classList.add("dragging"); self.el.classList.add("is-dragging"); }
      e.preventDefault();
      var over = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null, target = over && over.closest ? over.closest(".pg-card") : null;
      T.$$(".pg-card", self.el).forEach(function (c) { c.classList.remove("drop-before", "drop-after"); });
      if (target && target !== drag.card) {
        var r = target.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
        target.classList.add(after ? "drop-after" : "drop-before"); drag.to = +target.getAttribute("data-n") + (after ? 1 : 0);
      } else drag.to = null;
    }, { passive: false });
    window.addEventListener("pointerup", function () {
      if (!drag) return; var d = drag; drag = null;
      d.card.classList.remove("dragging"); self.el.classList.remove("is-dragging");
      if (d.moved) {
        self._justDragged = true; setTimeout(function () { self._justDragged = false; }, 0);
        if (d.to != null) self.move(d.from, d.to);
        else T.$$(".pg-card", self.el).forEach(function (c) { c.classList.remove("drop-before", "drop-after"); });
      }
    });
    this.el.addEventListener("click", function (e) { if (self._justDragged) { e.stopImmediatePropagation(); } }, true);
  };
  /* Moves page "from" so it lands before the page now at position "to". */
  PdfPages.prototype.move = function (from, to) {
    if (to > from) to--; if (to === from) { this.render(); return; }
    var p = this.pages.splice(from, 1)[0]; this.pages.splice(to, 0, p); this.render(); this._changed();
  };
  PdfPages.prototype.selected = function () { return this.pages.filter(function (p) { return p.sel; }); };
  PdfPages.prototype.selectAll = function (v) { this.pages.forEach(function (p) { p.sel = v; if (p.card) p.card.classList.toggle("selected", v); }); if (this.opts.onSelect) this.opts.onSelect(this); };
  PdfPages.prototype.rotate = function (list, deg) { var self = this; list.forEach(function (p) { p.rot = ((p.rot + deg) % 360 + 360) % 360; self._paintThumb(p); }); this._changed(); };
  PdfPages.prototype.remove = function (list) { this.pages = this.pages.filter(function (p) { return list.indexOf(p) < 0; }); this.render(); this._changed(); };
  PdfPages.prototype.reverse = function () { this.pages.reverse(); this.render(); this._changed(); };
  PdfPages.prototype.removeFile = function (rec) { rec.gone = true; this.files.splice(this.files.indexOf(rec), 1); this.pages = this.pages.filter(function (p) { return p.file !== rec; }); this.render(); this._changed(); };
  /* Puts pages back in file order, keeping each file's own page order. Used when files are reordered. */
  PdfPages.prototype.sortByFiles = function () {
    var files = this.files, order = this.pages.map(function (p, i) { return { p: p, i: i }; });
    order.sort(function (a, b) { var fa = a.p.blank ? -1 : files.indexOf(a.p.file), fb = b.p.blank ? -1 : files.indexOf(b.p.file); return fa === fb ? a.i - b.i : fa - fb; });
    this.pages = order.map(function (o) { return o.p; }); this.render(); this._changed();
  };
  /* Builds a new PDF from a list of pages (all pages when left out). */
  PdfPages.prototype.build = function (list) {
    list = list || this.pages;
    return this.libsReady().then(function (lib) {
      var L = lib.L;
      return L.PDFDocument.create().then(function (out) {
        var copies = new Map();
        return list.reduce(function (pr, p) {
          return pr.then(function () {
            if (p.blank) { var bp = out.addPage([p.w, p.h]); if (p.rot) bp.setRotation(L.degrees(p.rot)); return; }
            return out.copyPages(p.file.lib, [p.index]).then(function (pgs) {
              var pg = pgs[0]; out.addPage(pg); if (p.rot) pg.setRotation(L.degrees(((p.base + p.rot) % 360 + 360) % 360));
            });
          });
        }, Promise.resolve()).then(function () { return out.save(); });
      });
    }).then(function (bytes) { return new Blob([bytes], { type: "application/pdf" }); });
  };
  /* Turns "1-3, 5, 8-end" into page numbers. Throws a readable message when it cannot. */
  PdfPages.parseRanges = function (s, count) {
    var out = [];
    String(s).split(/[,;]+/).forEach(function (part) {
      part = part.trim(); if (!part) return;
      var m = part.match(/^(\d+)\s*(?:-|–|to)\s*(\d+|end)?$/i) || part.match(/^(\d+)$/);
      if (!m) throw new Error("“" + part + "” is not a page or range");
      var a = +m[1], b = m[2] ? (m[2].toLowerCase() === "end" ? count : +m[2]) : (/-|–|to/i.test(part) ? count : a);
      if (a < 1 || b > count || a > b) throw new Error("Pages go from 1 to " + count);
      out.push([a, b]);
    });
    return out;
  };
  /* Writes page numbers as short ranges: [1,2,3,5] becomes "1-3, 5". */
  PdfPages.toRanges = function (nums) {
    nums = nums.slice().sort(function (a, b) { return a - b; }); var out = [], s = null, prev = null;
    nums.forEach(function (n) { if (s == null) { s = prev = n; return; } if (n === prev + 1) { prev = n; return; } out.push(s === prev ? "" + s : s + "-" + prev); s = prev = n; });
    if (s != null) out.push(s === prev ? "" + s : s + "-" + prev); return out.join(", ");
  };
  PdfPages.COLORS = COLORS;
  window.PdfPages = PdfPages;
})();
