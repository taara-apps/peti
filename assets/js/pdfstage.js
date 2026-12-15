/* Peti page stage: shows one page of a PDF and lets you place boxes on it,
   such as a signature or a black redaction bar, then move and resize them.
   Box positions are kept as fractions of the upright page, so they do not
   depend on the size of the screen. Used by Sign PDF and Redact PDF. */
(function () {
  "use strict";
  var T = window.T;

  function PdfStage(el, opts) {
    this.el = el; this.opts = opts || {}; this.items = []; this.view = 0; this.count = 0; this.sel = null; this._token = 0; this._seq = 0;
    el.innerHTML = '<div class="ps-wrap"><canvas role="img" aria-label="Page preview"></canvas><div class="ps-layer"></div></div>';
    this.wrap = el.querySelector(".ps-wrap"); this.canvas = el.querySelector("canvas"); this.layer = el.querySelector(".ps-layer");
    var self = this;
    this.layer.addEventListener("pointerdown", function (e) { self._down(e); });
    this.layer.addEventListener("keydown", function (e) { self._key(e); });
    this.layer.addEventListener("focusin", function (e) { var it = e.target.closest(".ps-item"); if (it) self.select(it.getAttribute("data-id")); });
    if (this.opts.onPlace) this.canvas.addEventListener("click", function (e) {
      var r = self.canvas.getBoundingClientRect();
      self.opts.onPlace(self.view, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });
  }

  PdfStage.libs = null;
  PdfStage.ready = function () {
    if (!PdfStage.libs) PdfStage.libs = Promise.all([T.loadPdfJs(), T.loadScript("vendor/pdf-lib.min.js")]).then(function (r) { return { pdfjs: r[0], L: window.PDFLib }; });
    return PdfStage.libs;
  };

  /* Opens a PDF from its bytes. Keeps a copy, because pdf.js takes over the buffer it reads. */
  PdfStage.prototype.open = function (buf) {
    var self = this;
    this.buf = buf; this.items = []; this.view = 0; this.sel = null;
    return PdfStage.ready().then(function (lib) { return lib.pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise; }).then(function (pdf) {
      self.pdf = pdf; self.count = pdf.numPages; return self.show(0);
    });
  };

  /* Draws page i (0-based) upright, with its boxes on top. */
  PdfStage.prototype.show = function (i) {
    var self = this, my = ++this._token;
    this.view = Math.max(0, Math.min(this.count - 1, i));
    return this.pdf.getPage(this.view + 1).then(function (pg) {
      var vp0 = pg.getViewport({ scale: 1 }), s = Math.min(3, 1100 / Math.max(vp0.width, vp0.height)), vp = pg.getViewport({ scale: s });
      var tmp = document.createElement("canvas"); tmp.width = Math.round(vp.width); tmp.height = Math.round(vp.height);
      var x = tmp.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, tmp.width, tmp.height);
      self.pageSize = { w: vp0.width, h: vp0.height };
      return pg.render({ canvasContext: x, viewport: vp }).promise.then(function () {
        if (my !== self._token) return;
        self.canvas.width = tmp.width; self.canvas.height = tmp.height; self.canvas.getContext("2d").drawImage(tmp, 0, 0);
        self.wrap.style.aspectRatio = tmp.width + " / " + tmp.height;
        self.drawItems();
        if (self.opts.onPage) self.opts.onPage(self.view, self.count);
      });
    });
  };

  /* An item: { page, x, y, w, h } as fractions of the upright page, plus
     kind, label, and either src (a picture) or fill (a colour). */
  PdfStage.prototype.add = function (item) {
    item.id = String(++this._seq);
    if (item.page == null) item.page = this.view;
    this.items.push(item); this.sel = item.id; this.drawItems(); this._changed();
    var el = this.layer.querySelector('[data-id="' + item.id + '"]'); if (el) el.focus();
    return item;
  };
  PdfStage.prototype.remove = function (id) {
    this.items = this.items.filter(function (x) { return x.id !== id; });
    if (this.sel === id) this.sel = null;
    this.drawItems(); this._changed();
  };
  PdfStage.prototype.clear = function (page) {
    this.items = page == null ? [] : this.items.filter(function (x) { return x.page !== page; });
    this.sel = null; this.drawItems(); this._changed();
  };
  PdfStage.prototype.select = function (id) {
    if (this.sel === id) return;
    this.sel = id;
    T.$$(".ps-item", this.layer).forEach(function (n) { n.classList.toggle("selected", n.getAttribute("data-id") === id); });
    if (this.opts.onSelect) this.opts.onSelect(this.get(id));
  };
  PdfStage.prototype.get = function (id) { return this.items.filter(function (x) { return x.id === id; })[0] || null; };
  PdfStage.prototype._changed = function () { if (this.opts.onChange) this.opts.onChange(this.items); };

  PdfStage.prototype.drawItems = function () {
    var self = this;
    this.layer.innerHTML = this.items.filter(function (x) { return x.page === self.view; }).map(function (x) {
      var inner = x.src ? '<img src="' + x.src + '" alt="" draggable="false">' : "";
      return '<div class="ps-item' + (x.fill ? " ps-fill" : "") + (x.id === self.sel ? " selected" : "") + '" data-id="' + x.id + '" tabindex="0" role="button" aria-label="' + T.esc(x.label || "Box") + '. Drag to move. Arrow keys move it, Delete removes it."' +
        ' style="left:' + x.x * 100 + "%;top:" + x.y * 100 + "%;width:" + x.w * 100 + "%;height:" + x.h * 100 + "%" + (x.fill ? ";background:" + x.fill : "") + '">' + inner +
        '<button class="ps-del" tabindex="-1" title="Remove" aria-label="Remove">' + T.icon("close") + '</button><span class="ps-handle" aria-hidden="true"></span></div>';
    }).join("");
  };

  PdfStage.prototype._down = function (e) {
    var node = e.target.closest(".ps-item"); if (!node) return;
    var id = node.getAttribute("data-id"), it = this.get(id), self = this;
    if (e.target.closest(".ps-del")) { e.preventDefault(); this.remove(id); return; }
    this.select(id); node.focus({ preventScroll: true });
    var resize = !!e.target.closest(".ps-handle"), r = this.layer.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, o = { x: it.x, y: it.y, w: it.w, h: it.h };
    var ratio = it.keepRatio ? (o.w * r.width) / (o.h * r.height) : 0;
    e.preventDefault(); node.setPointerCapture && node.setPointerCapture(e.pointerId);
    function move(ev) {
      var dx = (ev.clientX - sx) / r.width, dy = (ev.clientY - sy) / r.height;
      if (resize) {
        it.w = Math.max(0.01, Math.min(1 - o.x, o.w + dx));
        it.h = ratio ? it.w * r.width / ratio / r.height : Math.max(0.005, Math.min(1 - o.y, o.h + dy));
        if (it.y + it.h > 1) { it.h = 1 - it.y; if (ratio) it.w = it.h * r.height * ratio / r.width; }
      } else {
        it.x = Math.max(0, Math.min(1 - it.w, o.x + dx)); it.y = Math.max(0, Math.min(1 - it.h, o.y + dy));
      }
      node.style.left = it.x * 100 + "%"; node.style.top = it.y * 100 + "%"; node.style.width = it.w * 100 + "%"; node.style.height = it.h * 100 + "%";
    }
    function up() { node.removeEventListener("pointermove", move); node.removeEventListener("pointerup", up); node.removeEventListener("pointercancel", up); self._changed(); }
    node.addEventListener("pointermove", move); node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
  };

  PdfStage.prototype._key = function (e) {
    var node = e.target.closest(".ps-item"); if (!node) return;
    var it = this.get(node.getAttribute("data-id")); if (!it) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); this.remove(it.id); return; }
    var step = e.shiftKey ? 0.05 : 0.01, dx = 0, dy = 0;
    if (e.key === "ArrowLeft") dx = -step; else if (e.key === "ArrowRight") dx = step; else if (e.key === "ArrowUp") dy = -step; else if (e.key === "ArrowDown") dy = step; else return;
    e.preventDefault();
    it.x = Math.max(0, Math.min(1 - it.w, it.x + dx)); it.y = Math.max(0, Math.min(1 - it.h, it.y + dy));
    node.style.left = it.x * 100 + "%"; node.style.top = it.y * 100 + "%"; this._changed();
  };

  /* Maps a box from the upright view to the page's own space, for pdf-lib.
     Returns the lower-left corner, the size and the turn to draw with. */
  PdfStage.place = function (page, it) {
    var rot = ((page.getRotation().angle || 0) % 360 + 360) % 360, mb = page.getMediaBox(), w = mb.width, h = mb.height;
    var W = rot % 180 ? h : w, H = rot % 180 ? w : h, bw = it.w * W, bh = it.h * H, x = it.x * W, y = H - (it.y + it.h) * H, px = x, py = y;
    if (rot === 90) { px = w - y; py = x; } else if (rot === 180) { px = w - x; py = h - y; } else if (rot === 270) { px = y; py = h - x; }
    return { x: px + mb.x, y: py + mb.y, width: bw, height: bh, rotate: rot };
  };

  /* Draws picture items onto the pages of a pdf-lib document. */
  PdfStage.stampImages = function (doc, L, items) {
    var pages = doc.getPages(), cache = {};
    return items.reduce(function (p, it) {
      return p.then(function () {
        if (!it.src) return;
        var key = it.src;
        var img = cache[key] || (cache[key] = doc.embedPng(it.src));
        return img.then(function (im) {
          var page = pages[it.page], q = PdfStage.place(page, it);
          page.drawImage(im, { x: q.x, y: q.y, width: q.width, height: q.height, rotate: L.degrees(q.rotate) });
        });
      });
    }, Promise.resolve());
  };

  window.PdfStage = PdfStage;
})();
