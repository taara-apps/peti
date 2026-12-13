/* Crop box over a picture. Drag the box to move it, drag a corner to resize it.
   T.Cropper(container, { aspect: width / height or 0 for free, onChange: fn })
   .setSource(canvasOrImage)  opts.onMove(rect) while dragging  opts.round for a circle guide
    .setAspect(a)  .rect() → {x, y, w, h} in source pixels  .setScale(0..1) */
(function () {
  "use strict";
  function Cropper(container, opts) {
    opts = opts || {};
    var self = this, aspect = opts.aspect || 0, src = null, W = 0, H = 0, r = { x: 0, y: 0, w: 0, h: 0 };
    container.classList.add("cropper"); if (opts.round) container.classList.add("round");
    container.innerHTML = '<canvas class="crop-canvas" role="img" aria-label="Picture to crop"></canvas><div class="crop-box" tabindex="0" aria-label="Crop area. Use the arrow keys to move it."><span data-h="nw"></span><span data-h="ne"></span><span data-h="sw"></span><span data-h="se"></span></div>';
    var cv = container.querySelector("canvas"), box = container.querySelector(".crop-box");
    function scale() { return cv.clientWidth ? cv.clientWidth / W : 1; }
    function clamp() {
      r.w = Math.max(8, Math.min(r.w, W)); r.h = Math.max(8, Math.min(r.h, H));
      if (aspect) { if (r.w / r.h > aspect) r.w = r.h * aspect; else r.h = r.w / aspect; }
      r.x = Math.max(0, Math.min(r.x, W - r.w)); r.y = Math.max(0, Math.min(r.y, H - r.h));
    }
    function draw() {
      var s = scale();
      box.style.left = r.x * s + "px"; box.style.top = r.y * s + "px"; box.style.width = r.w * s + "px"; box.style.height = r.h * s + "px";
    }
    function changed() { draw(); if (opts.onChange) opts.onChange(self.rect()); }
    function fit(fraction) {
      var f = fraction || 0.9, cx = r.w ? r.x + r.w / 2 : W / 2, cy = r.h ? r.y + r.h / 2 : H / 2;
      if (aspect) { if (W / H > aspect) { r.h = H * f; r.w = r.h * aspect; } else { r.w = W * f; r.h = r.w / aspect; } }
      else { r.w = W * f; r.h = H * f; }
      r.x = cx - r.w / 2; r.y = cy - r.h / 2; clamp();
    }
    this.setSource = function (source) {
      src = source; W = source.naturalWidth || source.width; H = source.naturalHeight || source.height;
      var max = 1400, k = Math.min(1, max / Math.max(W, H));
      cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      cv.getContext("2d").drawImage(source, 0, 0, cv.width, cv.height);
      r = { x: 0, y: 0, w: 0, h: 0 }; fit(0.9); changed();
    };
    this.setAspect = function (a) { aspect = a || 0; if (src) { var cx = r.x + r.w / 2, cy = r.y + r.h / 2, area = r.w * r.h; if (aspect) { r.w = Math.sqrt(area * aspect); r.h = r.w / aspect; } r.x = cx - r.w / 2; r.y = cy - r.h / 2; clamp(); if (r.w < 8) fit(0.9); changed(); } };
    this.setScale = function (f) { if (src) { fit(Math.max(0.05, Math.min(1, f))); changed(); } };
    this.reset = function () { if (src) { r = { x: 0, y: 0, w: 0, h: 0 }; fit(0.9); changed(); } };
    this.rect = function () { return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }; };
    this.source = function () { return src; };
    var drag = null;
    box.addEventListener("pointerdown", function (e) {
      e.preventDefault(); box.setPointerCapture(e.pointerId);
      drag = { h: e.target.getAttribute("data-h"), sx: e.clientX, sy: e.clientY, r: { x: r.x, y: r.y, w: r.w, h: r.h } };
    });
    box.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var s = scale(), dx = (e.clientX - drag.sx) / s, dy = (e.clientY - drag.sy) / s, o = drag.r;
      if (!drag.h) { r.x = o.x + dx; r.y = o.y + dy; clamp(); draw(); if (opts.onMove) opts.onMove(self.rect()); return; }
      var left = drag.h.indexOf("w") >= 0, top = drag.h.indexOf("n") >= 0;
      var ax = left ? o.x + o.w : o.x, ay = top ? o.y + o.h : o.y;
      var w = Math.max(8, left ? o.w - dx : o.w + dx), h = Math.max(8, top ? o.h - dy : o.h + dy);
      if (aspect) { if (w / h > aspect) h = w / aspect; else w = h * aspect; }
      w = Math.min(w, left ? ax : W - ax); h = Math.min(h, top ? ay : H - ay);
      if (aspect) { if (w / h > aspect) w = h * aspect; else h = w / aspect; }
      r.w = w; r.h = h; r.x = left ? ax - w : ax; r.y = top ? ay - h : ay; draw(); if (opts.onMove) opts.onMove(self.rect());
    });
    function end() { if (drag) { drag = null; changed(); } }
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
    box.addEventListener("keydown", function (e) {
      var step = (e.shiftKey ? 10 : 1) / scale(), k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!k) return; e.preventDefault(); r.x += k[0] * step; r.y += k[1] * step; clamp(); changed();
    });
    window.addEventListener("resize", draw);
  }
  /* Draws the cropped part of src into a new canvas of outW × outH, filling with bg first. */
  Cropper.render = function (src, rect, outW, outH, bg) {
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(outW)); c.height = Math.max(1, Math.round(outH));
    var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(src, rect.x, rect.y, rect.w, rect.h, 0, 0, c.width, c.height);
    return c;
  };
  /* Returns a canvas with the picture turned by 90° steps and optionally mirrored. */
  Cropper.transform = function (img, quarterTurns, flip) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, q = ((quarterTurns % 4) + 4) % 4;
    var c = document.createElement("canvas"); c.width = q % 2 ? h : w; c.height = q % 2 ? w : h;
    var x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(q * Math.PI / 2); if (flip) x.scale(-1, 1);
    x.drawImage(img, -w / 2, -h / 2); return c;
  };
  window.T.Cropper = Cropper;
})();
