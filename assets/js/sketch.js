/* Peti Sketch: shapes, drawing and one editor, shared by Whiteboard, Annotate Image,
   Screenshot Mockup, Flowchart Maker and Mind Map. Plain canvas and SVG, no libraries.
   Shapes are plain objects in "world" units:
     box shapes   rect, ellipse, diamond, note, image, pixelate, text, marker: x, y, w, h
     path shapes  line, arrow, pen, highlight: points [[x, y], ...]
   Style fields: stroke, fill, sw (stroke width), dash, opacity, round, fontSize,
   startHead, endHead, curve, text (a label), n (marker number), src (image). */
(function () {
  "use strict";
  var FONT = 'Lexend, sans-serif';
  var LH = 1.25;
  var BOX = { rect: 1, ellipse: 1, diamond: 1, note: 1, image: 1, pixelate: 1, text: 1, marker: 1 };
  var PATH = { line: 1, arrow: 1, pen: 1, highlight: 1 };
  var LABELLED = { rect: 1, ellipse: 1, diamond: 1, note: 1 };
  var BINDABLE = { rect: 1, ellipse: 1, diamond: 1, note: 1, image: 1, text: 1 };
  var INK = { light: "#1e1e24", dark: "#e8e8ec" };
  var PAPER = { light: "#ffffff", dark: "#1d1d20" };

  var STROKES = [
    { c: "ink", name: "Black" }, { c: "#e01b24", name: "Red" }, { c: "#e66100", name: "Orange" },
    { c: "#26a269", name: "Green" }, { c: "#1c71d8", name: "Blue" }, { c: "#9141ac", name: "Purple" }, { c: "#77767b", name: "Grey" }
  ];
  var FILLS = [
    { c: "none", name: "No fill" }, { c: "#f9f06b", name: "Yellow" }, { c: "#ffbe6f", name: "Orange" }, { c: "#f6a5a5", name: "Pink" },
    { c: "#8ff0a4", name: "Green" }, { c: "#99c1f1", name: "Blue" }, { c: "#dc8add", name: "Purple" }, { c: "#deddda", name: "Grey" }, { c: "paper", name: "White" }
  ];
  var DEFAULTS = { stroke: "ink", fill: "none", sw: 2, dash: "solid", opacity: 1, round: true, fontSize: 20, startHead: "none", endHead: "arrow", curve: false };

  function color(c, theme) { return c === "ink" ? INK[theme || "light"] : c === "paper" ? PAPER[theme || "light"] : c; }
  var seq = 0;
  function uid() { seq++; return (window.crypto && crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)) + seq.toString(36); }
  function f(n) { return Math.round(n * 100) / 100; }
  function pt(p) { return f(p[0]) + " " + f(p[1]); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* ---------- Text ---------- */
  var mctx = document.createElement("canvas").getContext("2d");
  function font(size, weight) { return (weight || 500) + " " + size + "px " + FONT; }
  function wrap(text, size, maxW, weight) {
    mctx.font = font(size, weight);
    var out = [];
    String(text == null ? "" : text).split("\n").forEach(function (para) {
      if (!maxW || mctx.measureText(para).width <= maxW) { out.push(para); return; }
      var line = "";
      para.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        var tryL = line + w;
        if (line.trim() && w.trim() && mctx.measureText(tryL).width > maxW) { out.push(line.replace(/\s+$/, "")); line = w; }
        else line = tryL;
        while (line.length > 1 && mctx.measureText(line).width > maxW) {
          var k = line.length - 1;
          while (k > 1 && mctx.measureText(line.slice(0, k)).width > maxW) k--;
          out.push(line.slice(0, k)); line = line.slice(k);
        }
      });
      out.push(line);
    });
    return out;
  }
  function measure(text, size, weight) {
    mctx.font = font(size, weight);
    var lines = String(text == null ? "" : text).split("\n"), w = 0;
    lines.forEach(function (l) { w = Math.max(w, mctx.measureText(l).width); });
    return { w: Math.ceil(w) + 2, h: Math.ceil(lines.length * size * LH), lines: lines };
  }
  function fitText(s) {
    if (s.type !== "text") return s;
    var m = measure(s.text || " ", s.fontSize || 20);
    s.w = Math.max(m.w, 4); s.h = m.h;
    return s;
  }
  function labelBox(s) {
    var pad = 10, w = Math.abs(s.w), h = Math.abs(s.h), x = Math.min(s.x, s.x + s.w), y = Math.min(s.y, s.y + s.h);
    if (s.type === "ellipse") return { x: x + w * 0.15, y: y + h * 0.15, w: w * 0.7, h: h * 0.7 };
    if (s.type === "diamond") return { x: x + w * 0.25, y: y + h * 0.25, w: w * 0.5, h: h * 0.5 };
    return { x: x + pad, y: y + pad, w: Math.max(4, w - pad * 2), h: Math.max(4, h - pad * 2) };
  }
  function labelLines(s) {
    var b = labelBox(s), size = s.fontSize || 20;
    return { b: b, size: size, lines: wrap(s.text, size, b.w) };
  }

  /* ---------- Geometry as SVG path data (drawn by canvas with Path2D too) ---------- */
  function rectD(x, y, w, h, r) {
    if (!r) return "M" + pt([x, y]) + "H" + f(x + w) + "V" + f(y + h) + "H" + f(x) + "Z";
    r = Math.min(r, w / 2, h / 2);
    var a = "A" + f(r) + " " + f(r) + " 0 0 1 ";
    return "M" + pt([x + r, y]) + "H" + f(x + w - r) + a + pt([x + w, y + r]) + "V" + f(y + h - r) + a + pt([x + w - r, y + h]) +
      "H" + f(x + r) + a + pt([x, y + h - r]) + "V" + f(y + r) + a + pt([x + r, y]) + "Z";
  }
  function ellipseD(x, y, w, h) {
    var rx = w / 2, ry = h / 2, cy = y + ry, a = "A" + f(rx) + " " + f(ry) + " 0 1 0 ";
    return "M" + pt([x, cy]) + a + pt([x + w, cy]) + a + pt([x, cy]) + "Z";
  }
  function diamondD(x, y, w, h) { return "M" + pt([x + w / 2, y]) + "L" + pt([x + w, y + h / 2]) + "L" + pt([x + w / 2, y + h]) + "L" + pt([x, y + h / 2]) + "Z"; }
  function circleD(cx, cy, r) { return ellipseD(cx - r, cy - r, r * 2, r * 2); }
  function lineD(pts, curve) {
    if (!pts.length) return "";
    var d = "M" + pt(pts[0]), i;
    if (pts.length === 1) return d + "l0.01 0";
    if (!curve || pts.length < 3) { for (i = 1; i < pts.length; i++) d += "L" + pt(pts[i]); return d; }
    for (i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += "C" + pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + " " + pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + " " + pt(p2);
    }
    return d;
  }
  function penD(pts) {
    if (pts.length < 3) return lineD(pts);
    var d = "M" + pt(pts[0]);
    for (var i = 1; i < pts.length - 1; i++) d += "Q" + pt(pts[i]) + " " + pt([(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]);
    return d + "L" + pt(pts[pts.length - 1]);
  }
  function headSize(s) { return Math.max(10, (s.sw || 2) * 4); }
  /* The point to aim a head from: walk back until the line has some length. */
  function aimFrom(pts, end) {
    var n = pts.length, tip = end ? pts[n - 1] : pts[0];
    for (var i = 1; i < n; i++) {
      var q = end ? pts[n - 1 - i] : pts[i];
      if (Math.hypot(q[0] - tip[0], q[1] - tip[1]) > 1) return q;
    }
    return null;
  }
  function headD(tip, from, kind, size) {
    if (!from || !kind || kind === "none") return null;
    var a = Math.atan2(tip[1] - from[1], tip[0] - from[0]), s = size;
    var l = [tip[0] - s * Math.cos(a - 0.45), tip[1] - s * Math.sin(a - 0.45)], r = [tip[0] - s * Math.cos(a + 0.45), tip[1] - s * Math.sin(a + 0.45)];
    if (kind === "arrow") return { d: "M" + pt(l) + "L" + pt(tip) + "L" + pt(r), fill: false };
    if (kind === "triangle") return { d: "M" + pt(l) + "L" + pt(tip) + "L" + pt(r) + "Z", fill: true };
    if (kind === "dot") return { d: circleD(tip[0] - s * 0.3 * Math.cos(a), tip[1] - s * 0.3 * Math.sin(a), s * 0.3), fill: true };
    if (kind === "bar") { var px = Math.sin(a) * s * 0.45, py = -Math.cos(a) * s * 0.45; return { d: "M" + pt([tip[0] + px, tip[1] + py]) + "L" + pt([tip[0] - px, tip[1] - py]), fill: false }; }
    return null;
  }
  function heads(s) {
    if (s.type !== "arrow" && s.type !== "line") return [];
    var out = [], size = headSize(s);
    var h1 = headD(s.points[s.points.length - 1], aimFrom(s.points, true), s.endHead, size); if (h1) out.push(h1);
    var h0 = headD(s.points[0], aimFrom(s.points, false), s.startHead, size); if (h0) out.push(h0);
    return out;
  }
  function norm(s) { return { x: Math.min(s.x, s.x + s.w), y: Math.min(s.y, s.y + s.h), w: Math.abs(s.w), h: Math.abs(s.h) }; }
  function cornerR(s, b) { return s.round ? Math.min(16, Math.min(b.w, b.h) * 0.18) : 0; }
  /* The main outline of a shape, or null for shapes drawn another way. */
  function outline(s) {
    var b;
    switch (s.type) {
      case "rect": b = norm(s); return { d: rectD(b.x, b.y, b.w, b.h, cornerR(s, b)), closed: true };
      case "note": b = norm(s); return { d: rectD(b.x, b.y, b.w, b.h, 6), closed: true };
      case "ellipse": b = norm(s); return { d: ellipseD(b.x, b.y, b.w, b.h), closed: true };
      case "diamond": b = norm(s); return { d: diamondD(b.x, b.y, b.w, b.h), closed: true };
      case "marker": b = norm(s); return { d: circleD(b.x + b.w / 2, b.y + b.h / 2, b.w / 2), closed: true };
      case "line": case "arrow": return { d: lineD(s.points, s.curve), closed: false };
      case "pen": case "highlight": return { d: penD(s.points), closed: false };
    }
    return null;
  }
  function dashArr(s) { var w = s.sw || 2; return s.dash === "dashed" ? [w * 4, w * 3] : s.dash === "dotted" ? [0.01, w * 2.6] : []; }
  function hlWidth(s) { return (s.sw || 2) * 7; }

  /* ---------- Bounds ---------- */
  function bounds(s) {
    if (s.type === "text" && (!s.w || !s.h)) fitText(s);
    if (BOX[s.type]) return norm(s);
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    (s.points || []).forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var pad = s.type === "highlight" ? hlWidth(s) / 2 : (s.sw || 2) / 2 + ((s.type === "arrow" || s.type === "line") && (s.endHead !== "none" || s.startHead !== "none") ? headSize(s) * 0.5 : 0);
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  }
  function boundsAll(shapes) {
    if (!shapes.length) return null;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    shapes.forEach(function (s) { var b = bounds(s); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /* ---------- Images ---------- */
  var imgCache = {}, imgWaiters = [];
  function imageFor(src) {
    var im = imgCache[src];
    if (!im) {
      im = imgCache[src] = new Image();
      im.onload = function () { imgWaiters.forEach(function (fn) { fn(); }); };
      im.src = src;
    }
    return im.complete && im.naturalWidth ? im : null;
  }
  function onImageLoad(fn) { imgWaiters.push(fn); }
  /* A picture as a data URL no larger than max pixels on its long side. */
  function imageData(img, max) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, (max || 1600) / Math.max(w, h));
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    var png = c.toDataURL("image/png");
    if (png.length < 900000) return { src: png, w: c.width, h: c.height };
    return { src: c.toDataURL("image/jpeg", 0.88), w: c.width, h: c.height };
  }

  /* ---------- Drawing on a canvas ---------- */
  function pixelCanvas(s, src) {
    var b = norm(s), sw = src.width, sh = src.height;
    var x = Math.max(0, Math.floor(b.x)), y = Math.max(0, Math.floor(b.y)), x2 = Math.min(sw, Math.ceil(b.x + b.w)), y2 = Math.min(sh, Math.ceil(b.y + b.h));
    if (x2 - x < 1 || y2 - y < 1) return null;
    var block = Math.max(8, Math.round(Math.min(b.w, b.h) / 5));
    var tw = Math.max(1, Math.ceil((x2 - x) / block)), th = Math.max(1, Math.ceil((y2 - y) / block));
    var small = document.createElement("canvas"); small.width = tw; small.height = th;
    var sc = small.getContext("2d"); sc.imageSmoothingEnabled = true;
    sc.drawImage(src.img, x * src.k, y * src.k, (x2 - x) * src.k, (y2 - y) * src.k, 0, 0, tw, th);
    return { c: small, x: x, y: y, w: x2 - x, h: y2 - y };
  }
  function drawLabel(ctx, s, theme) {
    if (!s.text || s._editing) return;
    var L = labelLines(s), lh = L.size * LH, top = L.b.y + L.b.h / 2 - (L.lines.length * lh) / 2;
    ctx.font = font(L.size); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var ink = s.stroke === "none" ? "ink" : s.stroke;
    /* Light fills keep dark words, so a label stays readable in the dark style too. */
    var litFill = s.fill && s.fill !== "none" && s.fill !== "paper";
    ctx.fillStyle = s.type === "note" || (litFill && ink === "ink") ? INK.light : color(ink, theme);
    L.lines.forEach(function (l, i) { ctx.fillText(l, L.b.x + L.b.w / 2, top + lh * (i + 0.5)); });
  }
  function draw(ctx, s, o) {
    o = o || {};
    var theme = o.theme || "light", g = outline(s);
    ctx.save();
    ctx.globalAlpha = (s.opacity == null ? 1 : s.opacity) * (o.faded && o.faded[s.id] ? 0.25 : 1);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    var path = g ? new Path2D(g.d) : null;
    switch (s.type) {
      case "rect": case "ellipse": case "diamond":
        if (s.fill && s.fill !== "none") { ctx.fillStyle = color(s.fill, theme); ctx.fill(path); }
        if (s.stroke !== "none" && s.sw > 0) { ctx.strokeStyle = color(s.stroke, theme); ctx.lineWidth = s.sw; ctx.setLineDash(dashArr(s)); ctx.stroke(path); ctx.setLineDash([]); }
        drawLabel(ctx, s, theme);
        break;
      case "note":
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
        ctx.fillStyle = color(s.fill && s.fill !== "none" ? s.fill : "#f9f06b", theme); ctx.fill(path); ctx.restore();
        drawLabel(ctx, s, theme);
        break;
      case "marker": {
        var b = norm(s), r = b.w / 2;
        ctx.fillStyle = color(s.stroke === "none" ? "#e01b24" : s.stroke, theme); ctx.fill(path);
        ctx.lineWidth = Math.max(2, r * 0.14); ctx.strokeStyle = "#ffffff"; ctx.stroke(path);
        ctx.fillStyle = "#ffffff"; ctx.font = font(Math.round(r * 1.05), 800); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(String(s.n || 1), b.x + r, b.y + r + r * 0.04);
        break;
      }
      case "text": {
        if (s._editing) break;
        var size = s.fontSize || 20;
        ctx.font = font(size); ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillStyle = color(s.stroke === "none" ? "ink" : s.stroke, theme);
        String(s.text || "").split("\n").forEach(function (l, i) { ctx.fillText(l, s.x, s.y + i * size * LH + size * 0.1); });
        break;
      }
      case "image": {
        var bi = norm(s), im = imageFor(s.src);
        if (im) ctx.drawImage(im, bi.x, bi.y, bi.w, bi.h);
        else { ctx.fillStyle = "rgba(127,127,127,.2)"; ctx.fillRect(bi.x, bi.y, bi.w, bi.h); }
        break;
      }
      case "pixelate": {
        var pc = o.pixelSource ? pixelCanvas(s, o.pixelSource) : null;
        if (pc) { ctx.imageSmoothingEnabled = false; ctx.drawImage(pc.c, pc.x, pc.y, pc.w, pc.h); ctx.imageSmoothingEnabled = true; }
        else { var bp = norm(s); ctx.fillStyle = "#77767b"; ctx.fillRect(bp.x, bp.y, bp.w, bp.h); }
        break;
      }
      case "highlight":
        if (theme === "light") ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha *= theme === "light" ? 0.55 : 0.38;
        ctx.strokeStyle = color(s.stroke === "ink" ? "#f6d32d" : s.stroke, theme); ctx.lineWidth = hlWidth(s); ctx.lineCap = "butt";
        ctx.stroke(path);
        break;
      case "pen":
        ctx.strokeStyle = color(s.stroke, theme); ctx.lineWidth = s.sw; ctx.stroke(path);
        break;
      case "line": case "arrow":
        ctx.strokeStyle = color(s.stroke, theme); ctx.lineWidth = s.sw; ctx.setLineDash(dashArr(s)); ctx.stroke(path); ctx.setLineDash([]);
        heads(s).forEach(function (h) { var hp = new Path2D(h.d); if (h.fill) { ctx.fillStyle = ctx.strokeStyle; ctx.fill(hp); } ctx.stroke(hp); });
        if (s.text) {
          var mid = midPoint(s), sz = s.fontSize || 16, m = measure(s.text, sz);
          ctx.fillStyle = o.labelBg || color("paper", theme); ctx.fillRect(mid[0] - m.w / 2 - 4, mid[1] - m.h / 2 - 2, m.w + 8, m.h + 4);
          ctx.font = font(sz); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color(s.stroke, theme);
          m.lines.forEach(function (l, i) { ctx.fillText(l, mid[0], mid[1] - m.h / 2 + sz * LH * (i + 0.5)); });
        }
        break;
    }
    ctx.restore();
  }
  function midPoint(s) {
    var p = s.points, total = 0, i, segs = [];
    for (i = 1; i < p.length; i++) { var l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); segs.push(l); total += l; }
    var half = total / 2;
    for (i = 1; i < p.length; i++) {
      if (half <= segs[i - 1]) { var t = segs[i - 1] ? half / segs[i - 1] : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; }
      half -= segs[i - 1];
    }
    return p[0];
  }
  function render(ctx, shapes, o) { shapes.forEach(function (s) { draw(ctx, s, o); }); }

  /* ---------- SVG ---------- */
  function svgShape(s, o) {
    var theme = o.theme || "light", g = outline(s), op = s.opacity == null ? 1 : s.opacity, out = "";
    var alpha = op < 1 ? ' opacity="' + f(op) + '"' : "";
    function strokeAttrs() { var da = dashArr(s); return ' stroke="' + color(s.stroke, theme) + '" stroke-width="' + f(s.sw) + '" stroke-linecap="round" stroke-linejoin="round"' + (da.length ? ' stroke-dasharray="' + da.map(f).join(" ") + '"' : ""); }
    function label() {
      if (!s.text) return "";
      var L = labelLines(s), lh = L.size * LH, top = L.b.y + L.b.h / 2 - (L.lines.length * lh) / 2;
      var fill = s.type === "note" ? "#1e1e24" : color(s.stroke === "none" ? "ink" : s.stroke, theme);
      return '<text font-family="' + esc(FONT) + '" font-size="' + L.size + '" font-weight="500" fill="' + fill + '" text-anchor="middle" dominant-baseline="central">' +
        L.lines.map(function (l, i) { return '<tspan x="' + f(L.b.x + L.b.w / 2) + '" y="' + f(top + lh * (i + 0.5)) + '">' + esc(l) + "</tspan>"; }).join("") + "</text>";
    }
    switch (s.type) {
      case "rect": case "ellipse": case "diamond":
        out = '<path d="' + g.d + '" fill="' + (s.fill && s.fill !== "none" ? color(s.fill, theme) : "none") + '"' + (s.stroke !== "none" && s.sw > 0 ? strokeAttrs() : "") + "/>" + label();
        break;
      case "note":
        out = '<path d="' + g.d + '" fill="' + color(s.fill && s.fill !== "none" ? s.fill : "#f9f06b", theme) + '"/>' + label();
        break;
      case "marker": {
        var b = norm(s), r = b.w / 2;
        out = '<path d="' + g.d + '" fill="' + color(s.stroke === "none" ? "#e01b24" : s.stroke, theme) + '" stroke="#ffffff" stroke-width="' + f(Math.max(2, r * 0.14)) + '"/>' +
          '<text x="' + f(b.x + r) + '" y="' + f(b.y + r) + '" font-family="' + esc(FONT) + '" font-size="' + Math.round(r * 1.05) + '" font-weight="800" fill="#ffffff" text-anchor="middle" dominant-baseline="central">' + esc(s.n || 1) + "</text>";
        break;
      }
      case "text": {
        var size = s.fontSize || 20;
        out = '<text font-family="' + esc(FONT) + '" font-size="' + size + '" font-weight="500" fill="' + color(s.stroke === "none" ? "ink" : s.stroke, theme) + '" dominant-baseline="text-before-edge">' +
          String(s.text || "").split("\n").map(function (l, i) { return '<tspan x="' + f(s.x) + '" y="' + f(s.y + i * size * LH + size * 0.1) + '" xml:space="preserve">' + esc(l) + "</tspan>"; }).join("") + "</text>";
        break;
      }
      case "image": { var bi = norm(s); out = '<image href="' + esc(s.src) + '" x="' + f(bi.x) + '" y="' + f(bi.y) + '" width="' + f(bi.w) + '" height="' + f(bi.h) + '" preserveAspectRatio="none"/>'; break; }
      case "pixelate": {
        var pc = o.pixelSource ? pixelCanvas(s, o.pixelSource) : null, bp = norm(s);
        out = pc ? '<image href="' + pc.c.toDataURL() + '" x="' + pc.x + '" y="' + pc.y + '" width="' + pc.w + '" height="' + pc.h + '" preserveAspectRatio="none" style="image-rendering:pixelated"/>'
          : '<rect x="' + f(bp.x) + '" y="' + f(bp.y) + '" width="' + f(bp.w) + '" height="' + f(bp.h) + '" fill="#77767b"/>';
        break;
      }
      case "highlight":
        out = '<path d="' + g.d + '" fill="none" stroke="' + color(s.stroke === "ink" ? "#f6d32d" : s.stroke, theme) + '" stroke-width="' + f(hlWidth(s)) + '" stroke-linejoin="round" opacity="' + (theme === "light" ? 0.55 : 0.38) * op + '"' + (theme === "light" ? ' style="mix-blend-mode:multiply"' : "") + "/>";
        return out;
      case "pen":
        out = '<path d="' + g.d + '" fill="none" stroke="' + color(s.stroke, theme) + '" stroke-width="' + f(s.sw) + '" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case "line": case "arrow": {
        var c = color(s.stroke, theme);
        out = '<path d="' + g.d + '" fill="none"' + strokeAttrs() + "/>";
        heads(s).forEach(function (h) { out += '<path d="' + h.d + '" fill="' + (h.fill ? c : "none") + '" stroke="' + c + '" stroke-width="' + f(s.sw) + '" stroke-linecap="round" stroke-linejoin="round"/>'; });
        if (s.text) {
          var mid = midPoint(s), sz = s.fontSize || 16, m = measure(s.text, sz);
          out += '<rect x="' + f(mid[0] - m.w / 2 - 4) + '" y="' + f(mid[1] - m.h / 2 - 2) + '" width="' + f(m.w + 8) + '" height="' + f(m.h + 4) + '" fill="' + (o.labelBg || color("paper", theme)) + '"/>' +
            '<text font-family="' + esc(FONT) + '" font-size="' + sz + '" font-weight="500" fill="' + c + '" text-anchor="middle" dominant-baseline="central">' +
            m.lines.map(function (l, i) { return '<tspan x="' + f(mid[0]) + '" y="' + f(mid[1] - m.h / 2 + sz * LH * (i + 0.5)) + '">' + esc(l) + "</tspan>"; }).join("") + "</text>";
        }
        break;
      }
    }
    return alpha && out ? "<g" + alpha + ">" + out + "</g>" : out;
  }
  /* The whole drawing as an SVG file. o: theme, background (true for a paper colour), pad. */
  function toSVG(shapes, o) {
    o = o || {};
    var b = boundsAll(shapes) || { x: 0, y: 0, w: 100, h: 100 }, pad = o.pad == null ? 24 : o.pad;
    var x = Math.floor(b.x - pad), y = Math.floor(b.y - pad), w = Math.ceil(b.w + pad * 2), h = Math.ceil(b.h + pad * 2);
    var bg = o.background ? '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + color("paper", o.theme) + '"/>' : "";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [x, y, w, h].join(" ") + '" width="' + w + '" height="' + h + '">' + bg +
      shapes.map(function (s) { return svgShape(s, o); }).join("") + "</svg>";
  }
  /* The whole drawing as a canvas. o: theme, background, pad, scale. */
  function toCanvas(shapes, o) {
    o = o || {};
    var b = boundsAll(shapes) || { x: 0, y: 0, w: 100, h: 100 }, pad = o.pad == null ? 24 : o.pad, k = o.scale || 2;
    var x = Math.floor(b.x - pad), y = Math.floor(b.y - pad), w = Math.ceil(b.w + pad * 2), h = Math.ceil(b.h + pad * 2);
    var lim = 16000 / Math.max(w, h); if (k > lim) k = lim;
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var ctx = c.getContext("2d");
    if (o.background) { ctx.fillStyle = color("paper", o.theme); ctx.fillRect(0, 0, c.width, c.height); }
    ctx.setTransform(k, 0, 0, k, -x * k, -y * k);
    render(ctx, shapes, o);
    return c;
  }

  /* ---------- Hit testing ---------- */
  var hctx = document.createElement("canvas").getContext("2d");
  function hit(s, x, y, tol) {
    var b = bounds(s), m = tol + (s.sw || 2);
    if (x < b.x - m || x > b.x + b.w + m || y < b.y - m || y > b.y + b.h + m) return false;
    if (s.type === "text" || s.type === "image" || s.type === "note" || s.type === "pixelate" || s.type === "marker") return x >= b.x - tol && x <= b.x + b.w + tol && y >= b.y - tol && y <= b.y + b.h + tol;
    var g = outline(s); if (!g) return false;
    var p = new Path2D(g.d);
    hctx.lineCap = "round"; hctx.lineJoin = "round";
    hctx.lineWidth = (s.type === "highlight" ? hlWidth(s) : (s.sw || 2)) + tol * 2;
    if (hctx.isPointInStroke(p, x, y)) return true;
    if (g.closed && ((s.fill && s.fill !== "none") || s.text)) return hctx.isPointInPath(p, x, y);
    if (s.type === "arrow" || s.type === "line") {
      if (heads(s).some(function (h) { return hctx.isPointInStroke(new Path2D(h.d), x, y); })) return true;
      if (s.text) { var mid = midPoint(s), mm = measure(s.text, s.fontSize || 16); return Math.abs(x - mid[0]) < mm.w / 2 + 6 && Math.abs(y - mid[1]) < mm.h / 2 + 4; }
    }
    return false;
  }

  /* ---------- Arrows that stay joined to shapes ---------- */
  function edgePoint(s, from, gap) {
    var b = norm(s), cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = from[0] - cx, dy = from[1] - cy;
    if (!dx && !dy) return [cx, cy];
    var a = b.w / 2 + gap, c = b.h / 2 + gap, t;
    if (s.type === "ellipse") t = 1 / Math.sqrt((dx / a) * (dx / a) + (dy / c) * (dy / c));
    else if (s.type === "diamond") t = 1 / (Math.abs(dx) / a + Math.abs(dy) / c);
    else t = Math.min(dx ? a / Math.abs(dx) : Infinity, dy ? c / Math.abs(dy) : Infinity);
    if (t >= 1) return null;
    return [cx + dx * t, cy + dy * t];
  }
  function center(s) { var b = norm(s); return [b.x + b.w / 2, b.y + b.h / 2]; }
  function updateBindings(shapes) {
    var byId = {};
    shapes.forEach(function (s) { byId[s.id] = s; });
    shapes.forEach(function (s) {
      if ((s.type !== "arrow" && s.type !== "line") || !s.points || s.points.length < 2) return;
      var p = s.points, n = p.length, A = s.start && byId[s.start], B = s.end && byId[s.end];
      if (s.start && !A) delete s.start;
      if (s.end && !B) delete s.end;
      if (A) { var otherA = n === 2 && B ? center(B) : p[1], ea = edgePoint(A, otherA, 6); if (ea) p[0] = ea; }
      if (B) { var otherB = n === 2 && A ? center(A) : p[n - 2], eb = edgePoint(B, otherB, 6); if (eb) p[n - 1] = eb; }
    });
  }

  /* ---------- Moving and scaling ---------- */
  function translate(s, o, dx, dy) {
    if (BOX[s.type]) { s.x = o.x + dx; s.y = o.y + dy; }
    if (o.points) s.points = o.points.map(function (q) { return [q[0] + dx, q[1] + dy]; });
  }
  function scaleShape(s, o, ax, ay, sx, sy) {
    if (s.type === "text" || s.type === "marker") {
      var k = Math.max(0.05, Math.abs(Math.abs(sx) > Math.abs(sy) ? sx : sy));
      var ob = norm(o), cx = ax + (ob.x + ob.w / 2 - ax) * sx, cy = ay + (ob.y + ob.h / 2 - ay) * sy;
      if (s.type === "text") { s.fontSize = Math.max(6, Math.round(o.fontSize * k * 10) / 10); fitText(s); }
      else { s.w = s.h = Math.max(12, o.w * k); }
      s.x = cx - s.w / 2; s.y = cy - s.h / 2;
      return;
    }
    if (BOX[s.type]) {
      s.x = ax + (o.x - ax) * sx; s.y = ay + (o.y - ay) * sy; s.w = o.w * sx; s.h = o.h * sy;
      var nb = norm(s); s.x = nb.x; s.y = nb.y; s.w = nb.w; s.h = nb.h;
    }
    if (o.points) s.points = o.points.map(function (q) { return [ax + (q[0] - ax) * sx, ay + (q[1] - ay) * sy]; });
  }
  function make(type, props, style) {
    var st = style || DEFAULTS, s = { id: uid(), type: type };
    ["stroke", "fill", "sw", "dash", "opacity", "round", "fontSize", "startHead", "endHead", "curve"].forEach(function (k) { if (st[k] != null) s[k] = st[k]; });
    if (type !== "arrow" && type !== "line") { delete s.startHead; delete s.endHead; delete s.curve; }
    if (type === "line" && st.lineHead == null) s.endHead = "none";
    if (type === "pen" || type === "highlight") { delete s.fill; delete s.dash; delete s.round; delete s.fontSize; }
    if (type === "highlight") s.stroke = st.highlight || "#f6d32d";
    if (type === "note") { s.fill = st.noteFill || "#f9f06b"; s.stroke = "none"; s.fontSize = Math.min(st.fontSize || 20, 20); }
    if (type === "pixelate" || type === "image") { delete s.stroke; delete s.fill; delete s.dash; delete s.round; delete s.fontSize; }
    for (var k in props) s[k] = props[k];
    if (type === "text") fitText(s);
    return s;
  }

  /* ---------- Icons for the drawing tools (16 by 16, drawn with lines) ---------- */
  var IC = {
    select: "M4 2.5v10.2l2.7-2.6 1.9 4.1 1.8-.8-1.9-4h3.8z",
    hand: "M5.5 8.5V4a1 1 0 0 1 2 0v3.5M7.5 6V3a1 1 0 0 1 2 0v4M9.5 4.5a1 1 0 0 1 2 0V8M11.5 6.5a1 1 0 0 1 2 0V10a4.5 4.5 0 0 1-4.5 4.5H8.4a4 4 0 0 1-3.3-1.7L2.8 9.6a1 1 0 0 1 1.6-1.2l1.1 1.4",
    rect: "M3 3.5h10a.5.5 0 0 1 .5.5v8a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z",
    diamond: "M8 1.8 14.2 8 8 14.2 1.8 8z",
    ellipse: "M8 2.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z",
    arrow: "M3 13 13 3M7 3h6v6",
    line: "M3 13 13 3",
    pen: "M10.5 2.5l3 3L6 13H3v-3z",
    highlight: "M9.5 2 14 6.5 8.5 12H5.5v-3zM2.5 14h11",
    text: "M3 3.5h10M8 3.5V13M6 13h4",
    note: "M3 2.5h10v7l-3.5 4H3zM13 9.5H9.5V13",
    image: "M2.5 3h11v10h-11zM2.5 11l3.5-3.5 3 3 2-2 2.5 2.5M10.5 5.5a1 1 0 1 1 0 .01",
    eraser: "M6.5 13.5h7M3.3 9.7l6-6a1.4 1.4 0 0 1 2 0l1.9 1.9a1.4 1.4 0 0 1 0 2L7.6 13.2H5.4L3.3 11a.9.9 0 0 1 0-1.3zM6.2 6.8l3.8 3.8",
    laser: "M2.5 13.5 9 7M11 2v2M11 8v2M8 5h2M12 5h2",
    marker: "M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2zM7 6.2l1.3-.8v5.4",
    pixelate: "M2.5 2.5h11v11h-11zM6.2 2.5v11M9.8 2.5v11M2.5 6.2h11M2.5 9.8h11",
    undo: "M5.5 3.5 2.5 6.5l3 3M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7",
    redo: "M10.5 3.5l3 3-3 3M13.5 6.5H6a3.5 3.5 0 0 0 0 7h3",
    lock: "M4.5 7.5h7v6h-7zM6 7.5v-2a2 2 0 0 1 4 0v2",
    minus: "M3 8h10",
    plus: "M3 8h10M8 3v10",
    fit: "M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10",
    front: "M5.5 5.5h8v8h-8zM2.5 10.5v-8h8",
    back: "M2.5 2.5h8v8h-8zM5.5 13.5h8v-8",
    forward: "M8 13V3M4 7l4-4 4 4",
    backward: "M8 3v10M4 9l4 4 4-4",
    duplicate: "M5.5 5.5h8v8h-8zM10.5 2.5h-8v8",
    trash: "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.7 9h5.6l.7-9",
    group: "M2.5 2.5h4v4h-4zM9.5 9.5h4v4h-4zM6.5 4.5h3a2 2 0 0 1 2 2v3",
    ungroup: "M2.5 2.5h4v4h-4zM9.5 9.5h4v4h-4z",
    alignLeft: "M2.5 2v12M5 4.5h8.5V7H5zM5 9h5v2.5H5z",
    alignCenter: "M8 2v12M3.5 4.5h9V7h-9zM5.5 9h5v2.5h-5z",
    alignRight: "M13.5 2v12M2.5 4.5H11V7H2.5zM6 9h5v2.5H6z",
    alignTop: "M2 2.5h12M4.5 5V13.5H7V5zM9 5v5h2.5V5z",
    alignMiddle: "M2 8h12M4.5 3.5h2.5v9H4.5zM9 5.5h2.5v5H9z",
    alignBottom: "M2 13.5h12M4.5 11V2.5H7V11zM9 11V6h2.5v5z",
    more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
    solid: "M2 8h12", dashed: "M2 8h3M7 8h2M11 8h3", dotted: "M2.5 8h.01M5.5 8h.01M8.5 8h.01M11.5 8h.01",
    sharp: "M3 13V3h10", rounded: "M3 13V7a4 4 0 0 1 4-4h6",
    curve: "M2.5 13C4 4 12 12 13.5 3", straight: "M2.5 13 13.5 3"
  };
  function icon(name, extra) {
    return '<svg class="icon sk-ic" viewBox="0 0 16 16" aria-hidden="true"' + (extra || "") + '><path d="' + (IC[name] || IC.rect) + '"/></svg>';
  }

  var TOOLS = {
    select: { name: "Select", key: "V" }, hand: { name: "Move the View", key: "H" },
    rect: { name: "Rectangle", key: "R" }, diamond: { name: "Diamond", key: "D" }, ellipse: { name: "Ellipse", key: "O" },
    arrow: { name: "Arrow", key: "A" }, line: { name: "Line", key: "L" }, pen: { name: "Pen", key: "P" },
    highlight: { name: "Highlighter", key: "G" }, text: { name: "Text", key: "T" }, note: { name: "Sticky Note", key: "N" },
    image: { name: "Picture", key: "I" }, eraser: { name: "Eraser", key: "E" }, laser: { name: "Laser Pointer", key: "K" },
    marker: { name: "Number", key: "M" }, pixelate: { name: "Pixelate", key: "X" }
  };
  var STYLE_FOR = {
    stroke: ["rect", "ellipse", "diamond", "line", "arrow", "pen", "text", "marker", "highlight"],
    fill: ["rect", "ellipse", "diamond", "note"],
    sw: ["rect", "ellipse", "diamond", "line", "arrow", "pen", "marker", "highlight"],
    dash: ["rect", "ellipse", "diamond", "line", "arrow"], round: ["rect"],
    curve: ["line", "arrow"], startHead: ["line", "arrow"], endHead: ["line", "arrow"],
    fontSize: ["text", "rect", "ellipse", "diamond", "note"]
  };
  var STAY = { pen: 1, highlight: 1, eraser: 1, laser: 1, marker: 1, pixelate: 1, hand: 1 };

  /* ---------- The editor ----------
     o.el            element that gets pointer events (the canvas)
     o.overlay       positioned element that holds the text box while you type
     o.toWorld(cx, cy) and o.toScreen(x, y)  client pixels <-> world units
     o.scale()       client pixels per world unit
     o.redraw()      draw everything again (call editor.drawOverlay in world space at the end)
     o.panZoom       optional { pan(dx, dy), zoomAt(cx, cy, factor) }
     o.binding       join arrows to shapes
     o.grid()        optional snap size, or 0
     o.keyScope      element; shortcuts work when focus is in it or on the page itself
     o.pickImage(p)  optional, for the Picture tool
     o.onChange()    after every change to the shapes */
  function Editor(o) {
    var E = this;
    E.o = o; E.shapes = []; E.sel = []; E.tool = "select"; E.lockTool = false;
    E.style = Object.assign({}, DEFAULTS, o.style || {});
    E.undoStack = []; E.redoStack = []; E.faded = {}; E.laser = []; E.ptrs = {}; E.listeners = []; E.clip = null;
    var el = o.el;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", function (e) { E._down(e); });
    el.addEventListener("pointermove", function (e) { E._move(e); });
    el.addEventListener("pointerup", function (e) { E._up(e); });
    el.addEventListener("pointercancel", function (e) { E._up(e, true); });
    el.addEventListener("dblclick", function (e) { E._dbl(e); });
    el.addEventListener("contextmenu", function (e) { if (E.drag) e.preventDefault(); });
    document.addEventListener("keydown", function (e) { E._key(e); });
    document.addEventListener("keyup", function (e) { if (e.key === " ") { E.space = false; E._cursor(); } });
    document.addEventListener("copy", function (e) { if (E._keysOk(e) && E.sel.length) { E.copy(e); e.preventDefault(); } });
    document.addEventListener("cut", function (e) { if (E._keysOk(e) && E.sel.length) { E.copy(e); E.remove(E.sel.slice()); e.preventDefault(); } });
    document.addEventListener("paste", function (e) { if (E._keysOk(e)) E._paste(e); });
    onImageLoad(function () { E.render(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { E.shapes.forEach(fitText); E.render(); });
  }
  var P = Editor.prototype;
  P.on = function (fn) { this.listeners.push(fn); };
  P.emit = function (what) { var E = this; E.listeners.forEach(function (fn) { fn(what); }); E.render(); };
  P.render = function () {
    var E = this;
    if (E._raf) return;
    E._raf = requestAnimationFrame(function () {
      E._raf = 0; E.o.redraw(); E._placeEditor();
      if (E.laser.length) { var now = performance.now(); E.laser = E.laser.filter(function (q) { return now - q.t < 900; }); if (E.laser.length) E.render(); }
    });
  };
  P.get = function (id) { for (var i = 0; i < this.shapes.length; i++) if (this.shapes[i].id === id) return this.shapes[i]; return null; };
  P.selected = function () { var E = this; return E.shapes.filter(function (s) { return E.sel.indexOf(s.id) >= 0; }); };
  P.setTool = function (t) {
    var E = this; E._finishText();
    E.tool = t; if (t !== "select") E.sel = [];
    E._cursor(); E.emit("tool");
  };
  P.snapshot = function () { return JSON.stringify(this.shapes); };
  P.commit = function (pre) {
    var E = this;
    if (pre == null || pre === E.snapshot()) return false;
    E.undoStack.push(pre); if (E.undoStack.length > 150) E.undoStack.shift();
    E.redoStack = [];
    if (E.o.onChange) E.o.onChange();
    E.emit("shapes");
    return true;
  };
  P.change = function (fn) { var pre = this.snapshot(); fn(); updateBindings(this.shapes); this.commit(pre); this.emit("style"); };
  P.load = function (shapes, keepHistory) {
    var E = this, pre = E.snapshot();
    E._finishText();
    E.shapes = (shapes || []).filter(function (s) { return s && s.type && (BOX[s.type] || PATH[s.type]); });
    E.shapes.forEach(function (s) { if (!s.id) s.id = uid(); fitText(s); });
    E.sel = [];
    if (keepHistory) E.commit(pre); else { E.undoStack = []; E.redoStack = []; }
    E.emit("shapes");
  };
  P.undo = function () { var E = this; E._finishText(); if (!E.undoStack.length) return; E.redoStack.push(E.snapshot()); E.shapes = JSON.parse(E.undoStack.pop()); E.sel = E.sel.filter(function (id) { return E.get(id); }); if (E.o.onChange) E.o.onChange(); E.emit("shapes"); };
  P.redo = function () { var E = this; E._finishText(); if (!E.redoStack.length) return; E.undoStack.push(E.snapshot()); E.shapes = JSON.parse(E.redoStack.pop()); E.sel = E.sel.filter(function (id) { return E.get(id); }); if (E.o.onChange) E.o.onChange(); E.emit("shapes"); };
  P.add = function (s, select) { var E = this, pre = E.snapshot(); E.shapes.push(s); updateBindings(E.shapes); if (select) E.sel = [s.id]; E.commit(pre); E.emit("select"); return s; };
  P.remove = function (ids) {
    var E = this, pre = E.snapshot();
    E.shapes = E.shapes.filter(function (s) { return ids.indexOf(s.id) < 0; });
    E.sel = E.sel.filter(function (id) { return ids.indexOf(id) < 0; });
    updateBindings(E.shapes); E.commit(pre); E.emit("select");
  };
  P.clear = function () { var E = this, pre = E.snapshot(); E._finishText(); E.shapes = []; E.sel = []; E.commit(pre); E.emit("select"); };
  P.selectAll = function () { this.sel = this.shapes.map(function (s) { return s.id; }); this.tool = "select"; this.emit("select"); };
  /* Change a style setting: on the selected shapes, and for the next shapes you draw. */
  P.setStyle = function (key, val) {
    var E = this;
    E.style[key] = val;
    var sel = E.selected();
    if (!sel.length) { E.emit("style"); return; }
    var OK = STYLE_FOR[key];
    E.change(function () {
      sel.forEach(function (s) {
        var ok = OK ? OK.indexOf(s.type) >= 0 : true;
        if (key === "fontSize" && s.text) ok = true;
        if (!ok) return;
        if (key === "fill" && s.type === "note") { if (val !== "none") s.fill = val; return; }
        if (key === "stroke" && s.type === "highlight") { s.stroke = val === "ink" ? "#f6d32d" : val; return; }
        s[key] = val;
        if (key === "sw" && s.type === "marker") { var c = center(s), r = 10 + val * 3; s.x = c[0] - r; s.y = c[1] - r; s.w = s.h = r * 2; }
        fitText(s);
      });
    });
  };
  P.order = function (how) {
    var E = this, ids = E.sel;
    if (!ids.length) return;
    E.change(function () {
      var inSel = function (s) { return ids.indexOf(s.id) >= 0; }, a = E.shapes, i, t;
      if (how === "front") E.shapes = a.filter(function (s) { return !inSel(s); }).concat(a.filter(inSel));
      else if (how === "back") E.shapes = a.filter(inSel).concat(a.filter(function (s) { return !inSel(s); }));
      else if (how === "forward") { for (i = a.length - 2; i >= 0; i--) if (inSel(a[i]) && !inSel(a[i + 1])) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
      else if (how === "backward") { for (i = 1; i < a.length; i++) if (inSel(a[i]) && !inSel(a[i - 1])) { t = a[i]; a[i] = a[i - 1]; a[i - 1] = t; } }
    });
  };
  P.align = function (how) {
    var E = this, sel = E.selected();
    if (sel.length < 2) return;
    var B = boundsAll(sel);
    E.change(function () {
      sel.forEach(function (s) {
        var b = bounds(s), dx = 0, dy = 0;
        if (how === "left") dx = B.x - b.x; else if (how === "right") dx = B.x + B.w - (b.x + b.w); else if (how === "center") dx = B.x + B.w / 2 - (b.x + b.w / 2);
        else if (how === "top") dy = B.y - b.y; else if (how === "bottom") dy = B.y + B.h - (b.y + b.h); else if (how === "middle") dy = B.y + B.h / 2 - (b.y + b.h / 2);
        translate(s, clone(s), dx, dy);
      });
    });
  };
  P.group = function (on) {
    var E = this, sel = E.selected();
    if (!sel.length) return;
    var g = uid();
    E.change(function () { sel.forEach(function (s) { if (on) s.g = g; else delete s.g; }); });
  };
  P.duplicate = function (dx) {
    var E = this, sel = E.selected();
    if (!sel.length) return;
    var pre = E.snapshot(), copies = E._cloneShapes(sel, dx == null ? 16 : dx);
    E.shapes = E.shapes.concat(copies); E.sel = copies.map(function (s) { return s.id; });
    E.commit(pre); E.emit("select");
  };
  P._cloneShapes = function (list, d) {
    var map = {}, gmap = {};
    var out = list.map(function (s) { var c = clone(s); map[s.id] = c.id = uid(); if (c.g) c.g = gmap[c.g] || (gmap[c.g] = uid()); translate(c, clone(c), d, d); return c; });
    out.forEach(function (c) { if (c.start) c.start = map[c.start]; if (c.end) c.end = map[c.end]; if (!c.start) delete c.start; if (!c.end) delete c.end; });
    return out;
  };
  P.copy = function (e) {
    var E = this, data = JSON.stringify({ type: "peti-shapes", shapes: E.selected() });
    E.clip = data;
    if (e && e.clipboardData) e.clipboardData.setData("text/plain", data);
  };
  P._paste = function (e) {
    var E = this, cd = e.clipboardData;
    var files = cd && cd.files ? Array.prototype.slice.call(cd.files) : [];
    if (files.length && E.o.pasteImage) { e.preventDefault(); E.o.pasteImage(files[0]); return; }
    var text = cd ? cd.getData("text/plain") : "";
    var data = null;
    try { var j = JSON.parse(text || E.clip || "null"); if (j && j.type === "peti-shapes") data = j; } catch (err) { data = null; }
    if (data) {
      e.preventDefault();
      var pre = E.snapshot(), copies = E._cloneShapes(data.shapes, 24);
      E.shapes = E.shapes.concat(copies); E.sel = copies.map(function (s) { return s.id; }); E.tool = "select";
      updateBindings(E.shapes); E.commit(pre); E.emit("select");
    } else if (text && E.o.pasteText) { e.preventDefault(); E.o.pasteText(text); }
  };
  P.nextMarker = function () { var n = 0; this.shapes.forEach(function (s) { if (s.type === "marker") n = Math.max(n, s.n || 0); }); return n + 1; };

  P._keysOk = function (e) {
    var t = e.target, tag = t && t.tagName;
    if (t && t.classList && t.classList.contains("sk-text-edit")) return false;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return false;
    if (document.querySelector("dialog[open]")) return false;
    var scope = this.o.keyScope;
    return !scope || t === document.body || t === document.documentElement || scope.contains(t);
  };
  P._key = function (e) {
    var E = this;
    if (!E._keysOk(e)) return;
    var k = e.key, mod = e.ctrlKey || e.metaKey;
    if (E.o.onKey && E.o.onKey(e)) return;
    if (k === " " && !mod) { if (E.o.panZoom) { E.space = true; E._cursor(); e.preventDefault(); } return; }
    if (mod && (k === "z" || k === "Z")) { e.preventDefault(); if (e.shiftKey) E.redo(); else E.undo(); return; }
    if (mod && (k === "y" || k === "Y")) { e.preventDefault(); E.redo(); return; }
    if (mod && (k === "a" || k === "A")) { e.preventDefault(); E.selectAll(); return; }
    if (mod && (k === "d" || k === "D")) { e.preventDefault(); E.duplicate(); return; }
    if (mod && (k === "g" || k === "G")) { e.preventDefault(); E.group(!e.shiftKey); return; }
    if (mod && (k === "]" || k === "}")) { e.preventDefault(); E.order(e.shiftKey ? "front" : "forward"); return; }
    if (mod && (k === "[" || k === "{")) { e.preventDefault(); E.order(e.shiftKey ? "back" : "backward"); return; }
    if (mod || e.altKey) return;
    if (k === "Delete" || k === "Backspace") { if (E.sel.length) { e.preventDefault(); E.remove(E.sel.slice()); } return; }
    if (k === "Escape") { if (E.sel.length || E.tool !== "select") { E.sel = []; E.setTool("select"); } return; }
    if (k === "Enter" && E.sel.length === 1) { var s = E.selected()[0]; if (LABELLED[s.type] || s.type === "text" || s.type === "arrow" || s.type === "line") { e.preventDefault(); E.editText(s); } return; }
    if (k.indexOf("Arrow") === 0 && E.sel.length) {
      e.preventDefault();
      var d = e.shiftKey ? 10 : 1, dx = k === "ArrowLeft" ? -d : k === "ArrowRight" ? d : 0, dy = k === "ArrowUp" ? -d : k === "ArrowDown" ? d : 0;
      E.change(function () { E.selected().forEach(function (s) { translate(s, clone(s), dx, dy); }); });
      return;
    }
    if (k.length === 1) {
      var up = k.toUpperCase();
      for (var t in TOOLS) if (TOOLS[t].key === up && E.o.tools.indexOf(t) >= 0) {
        e.preventDefault();
        if (t === "image") { if (E.o.pickImage) E.o.pickImage(null); } else E.setTool(t);
        return;
      }
      if (k === "1" && E.o.tools.indexOf("select") >= 0) E.setTool("select");
    }
  };

  /* ---------- Pointer work ---------- */
  P._world = function (e) { return this.o.toWorld(e.clientX, e.clientY); };
  P._snap = function (p) { var g = this.o.grid ? this.o.grid() : 0; return g ? [Math.round(p[0] / g) * g, Math.round(p[1] / g) * g] : p; };
  P.hitTop = function (p, tol) {
    for (var i = this.shapes.length - 1; i >= 0; i--) if (hit(this.shapes[i], p[0], p[1], tol)) return this.shapes[i];
    return null;
  };
  /* The top box shape whose inside holds the point, filled or not. */
  P.hitInside = function (p) {
    for (var i = this.shapes.length - 1; i >= 0; i--) {
      var s = this.shapes[i]; if (!LABELLED[s.type]) continue;
      var g = outline(s); if (g && g.closed && hctx.isPointInPath(new Path2D(g.d), p[0], p[1])) return s;
    }
    return null;
  };
  P._groupIds = function (s) { if (!s.g) return [s.id]; return this.shapes.filter(function (q) { return q.g === s.g; }).map(function (q) { return q.id; }); };
  P._handles = function () {
    var E = this, sel = E.selected(), k = 1 / E.o.scale();
    if (!sel.length || E.tool !== "select") return [];
    if (sel.length === 1 && sel[0].points && (sel[0].type === "arrow" || sel[0].type === "line")) {
      return sel[0].points.map(function (p, i) { return { kind: "point", i: i, x: p[0], y: p[1] }; });
    }
    var B = boundsAll(sel), m = 6 * k;
    var x0 = B.x - m, y0 = B.y - m, x1 = B.x + B.w + m, y1 = B.y + B.h + m;
    return [{ kind: "resize", c: "nw", x: x0, y: y0 }, { kind: "resize", c: "ne", x: x1, y: y0 }, { kind: "resize", c: "sw", x: x0, y: y1 }, { kind: "resize", c: "se", x: x1, y: y1 }];
  };
  P._handleAt = function (p) {
    var r = 9 / this.o.scale(), hs = this._handles();
    for (var i = 0; i < hs.length; i++) if (Math.abs(hs[i].x - p[0]) <= r && Math.abs(hs[i].y - p[1]) <= r) return hs[i];
    return null;
  };
  P._bindTarget = function (p, skip) {
    if (!this.o.binding) return null;
    var m = 10 / this.o.scale();
    for (var i = this.shapes.length - 1; i >= 0; i--) {
      var s = this.shapes[i];
      if (!BINDABLE[s.type] || s.id === skip) continue;
      var b = bounds(s);
      if (p[0] >= b.x - m && p[0] <= b.x + b.w + m && p[1] >= b.y - m && p[1] <= b.y + b.h + m) return s;
    }
    return null;
  };
  P._cursor = function () {
    var E = this, c = "default";
    if (E.space || E.tool === "hand") c = E.drag && E.drag.kind === "pan" ? "grabbing" : "grab";
    else if (E.tool === "text") c = "text";
    else if (E.tool === "eraser" || E.tool === "laser") c = "crosshair";
    else if (E.tool !== "select") c = "crosshair";
    else if (E._hover) c = E._hover;
    E.o.el.style.cursor = c;
  };
  P._down = function (e) {
    var E = this, o = E.o;
    if (e.button === 2) return;
    E._finishText();
    try { o.el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    E.ptrs[e.pointerId] = [e.clientX, e.clientY];
    var ids = Object.keys(E.ptrs);
    if (ids.length === 2 && o.panZoom) {
      E._cancelDrag();
      var a = E.ptrs[ids[0]], b = E.ptrs[ids[1]];
      E.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
      return;
    }
    if (ids.length > 1) return;
    e.preventDefault();
    /* A double tap on a touch screen works like a double click. */
    var now = performance.now(), lt = E._lastTap;
    E._lastTap = { t: now, x: e.clientX, y: e.clientY };
    if (e.pointerType !== "mouse" && lt && now - lt.t < 350 && Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 24 && E.tool === "select") { E._lastTap = null; E._dbl(e); return; }
    if (o.el.focus) o.el.focus({ preventScroll: true });
    var p = E._world(e), tool = E.tool;
    if (o.panZoom && (e.button === 1 || E.space || tool === "hand")) { E.drag = { kind: "pan", last: [e.clientX, e.clientY] }; E._cursor(); return; }
    E.pre = E.snapshot();
    var sp = E._snap(p), s, st = E.style;
    switch (tool) {
      case "select": {
        var h = E._handleAt(p);
        if (h) {
          if (h.kind === "point") { E.drag = { kind: "point", s: E.selected()[0], i: h.i }; return; }
          var B = boundsAll(E.selected()), ax = h.c[1] === "w" ? B.x + B.w : B.x, ay = h.c[0] === "n" ? B.y + B.h : B.y;
          E.drag = { kind: "resize", ax: ax, ay: ay, bx: h.c[1] === "w" ? B.x : B.x + B.w, by: h.c[0] === "n" ? B.y : B.y + B.h, orig: E.selected().map(clone) };
          return;
        }
        var t = E.hitTop(p, 5 / o.scale());
        if (t) {
          var gids = E._groupIds(t);
          if (e.shiftKey) {
            if (E.sel.indexOf(t.id) >= 0) E.sel = E.sel.filter(function (id) { return gids.indexOf(id) < 0; });
            else E.sel = E.sel.concat(gids);
          } else if (E.sel.indexOf(t.id) < 0) E.sel = gids;
          if (e.altKey && E.sel.length) { var copies = E._cloneShapes(E.selected(), 0); E.shapes = E.shapes.concat(copies); E.sel = copies.map(function (c) { return c.id; }); }
          E.drag = { kind: "move", start: p, orig: E.selected().map(clone), moved: false };
        } else {
          if (!e.shiftKey) E.sel = [];
          E.drag = { kind: "marquee", start: p, cur: p, base: E.sel.slice() };
        }
        E.emit("select");
        return;
      }
      case "eraser": E.drag = { kind: "erase", last: p }; E._eraseAt(p, p); E.render(); return;
      case "laser": E.drag = { kind: "laser" }; E.laser.push({ x: p[0], y: p[1], t: performance.now(), br: true }); E.render(); return;
      case "pen": case "highlight":
        s = make(tool, { points: [p] }, st); E.shapes.push(s); E.drag = { kind: "draw", s: s }; E.render(); return;
      case "line": case "arrow": {
        s = make(tool, { points: [sp, sp.slice()] }, st);
        var bt = E._bindTarget(p); if (bt) s.start = bt.id;
        E.shapes.push(s); E.drag = { kind: "line", s: s, start: sp }; E.render(); return;
      }
      case "rect": case "ellipse": case "diamond": case "note": case "pixelate":
        s = make(tool, { x: sp[0], y: sp[1], w: 0, h: 0 }, st); E.shapes.push(s); E.drag = { kind: "box", s: s, start: sp }; E.render(); return;
      case "text": E._newText(sp); return;
      case "marker": {
        var r = 10 + (st.sw || 2) * 3;
        s = make("marker", { x: p[0] - r, y: p[1] - r, w: r * 2, h: r * 2, n: E.nextMarker() }, st);
        E.shapes.push(s); E.commit(E.pre); E.emit("shapes"); return;
      }
      case "image": if (o.pickImage) o.pickImage(p); return;
    }
  };
  P._cancelDrag = function () {
    var E = this;
    if (E.drag && E.pre != null && E.drag.kind !== "pan") { E.shapes = JSON.parse(E.pre); E.faded = {}; }
    E.drag = null; E.render();
  };
  P._eraseAt = function (a, b) {
    var E = this, tol = 6 / E.o.scale(), steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (tol * 1.5)));
    for (var i = 0; i <= steps; i++) {
      var x = a[0] + (b[0] - a[0]) * i / steps, y = a[1] + (b[1] - a[1]) * i / steps;
      E.shapes.forEach(function (s) { if (!E.faded[s.id] && hit(s, x, y, tol)) E._groupIds(s).forEach(function (id) { E.faded[id] = 1; }); });
    }
  };
  P._move = function (e) {
    var E = this, o = E.o;
    if (E.ptrs[e.pointerId]) E.ptrs[e.pointerId] = [e.clientX, e.clientY];
    if (E.pinch) {
      var ids = Object.keys(E.ptrs);
      if (ids.length < 2) return;
      var a = E.ptrs[ids[0]], b = E.ptrs[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      o.panZoom.pan(m[0] - E.pinch.m[0], m[1] - E.pinch.m[1]);
      if (E.pinch.d > 0) o.panZoom.zoomAt(m[0], m[1], d / E.pinch.d);
      E.pinch = { d: d, m: m };
      return;
    }
    var D = E.drag, p = E._world(e);
    if (!D) {
      if (E.tool === "select" && e.pointerType === "mouse") {
        var h = E._handleAt(p);
        E._hover = h ? (h.kind === "point" ? "pointer" : (h.c === "nw" || h.c === "se" ? "nwse-resize" : "nesw-resize")) : (E.hitTop(p, 5 / o.scale()) ? "move" : "");
        E._cursor();
      }
      return;
    }
    var sp = E._snap(p), s, dx, dy;
    switch (D.kind) {
      case "pan": o.panZoom.pan(e.clientX - D.last[0], e.clientY - D.last[1]); D.last = [e.clientX, e.clientY]; return;
      case "move": {
        dx = p[0] - D.start[0]; dy = p[1] - D.start[1];
        var g = o.grid ? o.grid() : 0;
        if (g && D.orig.length) { var b0 = bounds(D.orig[0]); dx = Math.round((b0.x + dx) / g) * g - b0.x; dy = Math.round((b0.y + dy) / g) * g - b0.y; }
        if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
        if (Math.abs(dx) + Math.abs(dy) > 0) D.moved = true;
        var selIds = E.sel;
        D.orig.forEach(function (oo) {
          var t = E.get(oo.id); if (!t) return;
          translate(t, oo, dx, dy);
          if (t.start && selIds.indexOf(t.start) < 0) delete t.start;
          if (t.end && selIds.indexOf(t.end) < 0) delete t.end;
        });
        updateBindings(E.shapes); break;
      }
      case "marquee": {
        D.cur = p;
        var x0 = Math.min(D.start[0], p[0]), y0 = Math.min(D.start[1], p[1]), x1 = Math.max(D.start[0], p[0]), y1 = Math.max(D.start[1], p[1]), sel = D.base.slice();
        E.shapes.forEach(function (q) { var b = bounds(q); if (b.x >= x0 && b.y >= y0 && b.x + b.w <= x1 && b.y + b.h <= y1) E._groupIds(q).forEach(function (id) { if (sel.indexOf(id) < 0) sel.push(id); }); });
        E.sel = sel; break;
      }
      case "resize": {
        var sx = (p[0] - D.ax) / ((D.bx - D.ax) || 1), sy = (p[1] - D.ay) / ((D.by - D.ay) || 1);
        var uniform = e.shiftKey || D.orig.some(function (q) { return q.type === "image" || q.type === "text" || q.type === "marker"; }) && !e.altKey;
        if (uniform) { var k = Math.abs(sx) > Math.abs(sy) ? Math.abs(sx) : Math.abs(sy); sx = (sx < 0 ? -1 : 1) * k; sy = (sy < 0 ? -1 : 1) * k; }
        D.orig.forEach(function (oo) { var t = E.get(oo.id); if (t) scaleShape(t, oo, D.ax, D.ay, sx, sy); });
        updateBindings(E.shapes); break;
      }
      case "point": {
        s = D.s; var q = sp;
        var n = s.points.length, nb = D.i === 0 ? s.points[1] : D.i === n - 1 ? s.points[n - 2] : null;
        if (e.shiftKey && nb) q = snapAngle(nb, p);
        s.points[D.i] = q;
        if (D.i === 0) delete s.start; if (D.i === n - 1) delete s.end;
        E._bindHint = (D.i === 0 || D.i === n - 1) ? E._bindTarget(p, s.id) : null;
        break;
      }
      case "draw": {
        s = D.s; var last = s.points[s.points.length - 1];
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 1.2 / o.scale()) s.points.push([f(p[0]), f(p[1])]);
        break;
      }
      case "line": {
        s = D.s; s.points[1] = e.shiftKey ? snapAngle(D.start, sp) : sp;
        E._bindHint = E._bindTarget(p, s.start);
        break;
      }
      case "box": {
        s = D.s; var w = sp[0] - D.start[0], hh = sp[1] - D.start[1];
        if (e.shiftKey) { var m2 = Math.max(Math.abs(w), Math.abs(hh)); w = (w < 0 ? -1 : 1) * m2; hh = (hh < 0 ? -1 : 1) * m2; }
        s.x = D.start[0]; s.y = D.start[1]; s.w = w; s.h = hh;
        break;
      }
      case "erase": E._eraseAt(D.last, p); D.last = p; break;
      case "laser": E.laser.push({ x: p[0], y: p[1], t: performance.now() }); break;
    }
    E.render();
  };
  function snapAngle(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12);
    return [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len];
  }
  P._up = function (e, cancelled) {
    var E = this;
    delete E.ptrs[e.pointerId];
    if (E.pinch) { if (Object.keys(E.ptrs).length < 2) E.pinch = null; return; }
    var D = E.drag; if (!D) return;
    E.drag = null; E._bindHint = null;
    if (cancelled && D.kind !== "pan") { E._cancelDrag(); return; }
    var s = D.s, sc = E.o.scale(), backToSelect = !E.lockTool && !STAY[E.tool];
    switch (D.kind) {
      case "pan": E._cursor(); return;
      case "box": {
        var nb = norm(s); s.x = nb.x; s.y = nb.y; s.w = nb.w; s.h = nb.h;
        if (s.w * sc < 4 && s.h * sc < 4) {
          var size = { rect: [160, 100], ellipse: [140, 100], diamond: [150, 110], note: [180, 180] }[s.type];
          if (!size) { E.shapes.splice(E.shapes.indexOf(s), 1); break; }
          s.w = size[0]; s.h = size[1]; s.x -= s.w / 2; s.y -= s.h / 2;
        }
        if (s.type !== "pixelate") E.sel = [s.id];
        if (backToSelect) E.tool = "select";
        if (s.type === "note") { E.commit(E.pre); E.editText(s); E.emit("tool"); return; }
        break;
      }
      case "line": {
        var a = s.points[0], b = s.points[1];
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) * sc < 6) { E.shapes.splice(E.shapes.indexOf(s), 1); break; }
        var bt = E._bindTarget(b, s.start); if (bt) s.end = bt.id;
        if (s.start && s.start === s.end) delete s.end;
        updateBindings(E.shapes);
        E.sel = [s.id]; if (backToSelect) E.tool = "select";
        break;
      }
      case "point": {
        var n = s.points.length;
        if (D.i === 0 || D.i === n - 1) { var t = E._bindTarget(s.points[D.i], s.id); if (t) { if (D.i === 0) s.start = t.id; else s.end = t.id; } }
        updateBindings(E.shapes);
        break;
      }
      case "draw": if (s.points.length === 1) s.points.push([s.points[0][0] + 0.5, s.points[0][1] + 0.5]); break;
      case "erase": {
        var ids = Object.keys(E.faded); E.faded = {};
        if (ids.length) { E.shapes = E.shapes.filter(function (q) { return ids.indexOf(q.id) < 0; }); updateBindings(E.shapes); }
        break;
      }
      case "laser": E.render(); return;
      case "move": if (!D.moved && !e.shiftKey && !e.altKey) { /* a click on a selected shape */ } break;
    }
    E.commit(E.pre);
    E.emit("select");
  };
  P._dbl = function (e) {
    var E = this;
    if (E.tool !== "select") return;
    var p = E._world(e), t = E.hitTop(p, 5 / E.o.scale());
    if (!t) t = E.hitInside(p); // a double-click inside an empty box still types into the box
    if (t && (LABELLED[t.type] || t.type === "text" || ((t.type === "arrow" || t.type === "line") && E.o.binding))) { E.sel = [t.id]; E.editText(t); return; }
    if (!t && E.o.tools.indexOf("text") >= 0) E._newText(E._snap(p));
  };
  P._newText = function (p) {
    var E = this, size = E.style.fontSize || 20;
    var s = make("text", { x: p[0], y: p[1] - size * 0.6, text: "" }, E.style);
    E.pre = E.snapshot();
    E.shapes.push(s); E.sel = [s.id];
    if (!E.lockTool) E.tool = "select";
    E.editText(s, true);
    E.emit("tool");
  };
  /* Type into a shape, or into a text. The box sits over the canvas and follows zoom. */
  P.editText = function (s, isNew) {
    var E = this;
    E._finishText();
    var pre = isNew ? E.pre : E.snapshot();
    var ta = document.createElement("textarea");
    ta.className = "sk-text-edit"; ta.value = s.text || ""; ta.spellcheck = true; ta.setAttribute("aria-label", "Text");
    ta.setAttribute("autocapitalize", "sentences");
    s._editing = true;
    E.editing = { s: s, ta: ta, pre: pre };
    E.o.overlay.appendChild(ta);
    ta.addEventListener("input", function () { s.text = ta.value; fitText(s); E._placeEditor(); E.render(); });
    ta.addEventListener("keydown", function (ev) {
      ev.stopPropagation();
      if (ev.key === "Escape" || (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey))) { ev.preventDefault(); E._finishText(); }
    });
    ta.addEventListener("blur", function () { setTimeout(function () { if (E.editing && E.editing.ta === ta) E._finishText(); }, 0); });
    E._placeEditor();
    E.render();
    setTimeout(function () { ta.focus({ preventScroll: true }); ta.select(); }, 0);
  };
  P._placeEditor = function () {
    var E = this, ed = E.editing; if (!ed) return;
    var s = ed.s, ta = ed.ta, sc = E.o.scale(), ov = E.o.overlay.getBoundingClientRect(), size = (s.fontSize || 20) * sc;
    var st = ta.style;
    st.whiteSpace = s.type === "text" ? "pre" : "pre-wrap";
    st.fontSize = size + "px"; st.lineHeight = LH; st.color = s.type === "note" ? "#1e1e24" : color(s.stroke && s.stroke !== "none" ? s.stroke : "ink", E.o.theme ? E.o.theme() : "light");
    if (s.type === "text") {
      var p = E.o.toScreen(s.x, s.y), m = measure(s.text || " ", s.fontSize || 20);
      st.left = (p[0] - ov.left) + "px"; st.top = (p[1] - ov.top) + "px";
      st.width = Math.max(m.w * sc + size, 40) + "px"; st.height = Math.max(m.h * sc + 4, size * LH + 4) + "px";
      st.textAlign = "left";
    } else if (s.type === "arrow" || s.type === "line") {
      var mid = midPoint(s), mp = E.o.toScreen(mid[0], mid[1]), w = 200;
      st.left = (mp[0] - ov.left - w / 2) + "px"; st.top = (mp[1] - ov.top - size * 0.7) + "px"; st.width = w + "px"; st.height = (size * LH * Math.max(1, String(s.text || "").split("\n").length) + 6) + "px";
      st.textAlign = "center";
    } else {
      var b = labelBox(s), a = E.o.toScreen(b.x, b.y), lines = wrap(s.text || " ", s.fontSize || 20, b.w).length, hgt = lines * size * LH;
      st.left = (a[0] - ov.left) + "px"; st.width = b.w * sc + "px";
      st.top = (a[1] - ov.top + Math.max(0, (b.h * sc - hgt) / 2)) + "px"; st.height = (hgt + 4) + "px";
      st.textAlign = "center";
    }
  };
  P._finishText = function () {
    var E = this, ed = E.editing; if (!ed) return;
    E.editing = null;
    var s = ed.s;
    s.text = ed.ta.value.replace(/\s+$/, "");
    delete s._editing;
    if (ed.ta.parentNode) ed.ta.parentNode.removeChild(ed.ta);
    if (s.type === "text" && !s.text.trim()) { E.shapes = E.shapes.filter(function (q) { return q !== s; }); E.sel = []; }
    else if ((s.type === "arrow" || s.type === "line") && !s.text) delete s.text;
    fitText(s);
    E.commit(ed.pre);
    E.emit("select");
  };

  /* Selection boxes, handles and the laser trail. Call with the world transform set. */
  P.drawOverlay = function (ctx) {
    var E = this, k = 1 / E.o.scale(), accent = "#1c71d8";
    ctx.save();
    ctx.lineWidth = 1.25 * k; ctx.strokeStyle = accent; ctx.setLineDash([]);
    var sel = E.selected();
    if (sel.length && E.tool === "select" && !E.editing) {
      if (sel.length > 1) sel.forEach(function (s) { var b = bounds(s); ctx.globalAlpha = 0.5; ctx.strokeRect(b.x - 2 * k, b.y - 2 * k, b.w + 4 * k, b.h + 4 * k); ctx.globalAlpha = 1; });
      var line1 = sel.length === 1 && (sel[0].type === "arrow" || sel[0].type === "line");
      if (!line1) { var B = boundsAll(sel), m = 6 * k; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3 * k; ctx.strokeRect(B.x - m, B.y - m, B.w + m * 2, B.h + m * 2); ctx.strokeStyle = accent; ctx.lineWidth = 1.25 * k; ctx.setLineDash([4 * k, 3 * k]); ctx.strokeRect(B.x - m, B.y - m, B.w + m * 2, B.h + m * 2); ctx.setLineDash([]); }
      E._handles().forEach(function (h) {
        ctx.beginPath();
        if (h.kind === "point") ctx.arc(h.x, h.y, 5 * k, 0, Math.PI * 2); else ctx.rect(h.x - 4.5 * k, h.y - 4.5 * k, 9 * k, 9 * k);
        ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.stroke();
      });
    }
    if (E._bindHint) { var bb = bounds(E._bindHint); ctx.strokeStyle = accent; ctx.globalAlpha = 0.6; ctx.lineWidth = 3 * k; ctx.strokeRect(bb.x - 5 * k, bb.y - 5 * k, bb.w + 10 * k, bb.h + 10 * k); ctx.globalAlpha = 1; }
    var D = E.drag;
    if (D && D.kind === "marquee") {
      var x = Math.min(D.start[0], D.cur[0]), y = Math.min(D.start[1], D.cur[1]), w = Math.abs(D.cur[0] - D.start[0]), h2 = Math.abs(D.cur[1] - D.start[1]);
      ctx.fillStyle = "rgba(28,113,216,.08)"; ctx.fillRect(x, y, w, h2); ctx.lineWidth = k; ctx.strokeRect(x, y, w, h2);
    }
    if (E.laser.length > 1) {
      var now = performance.now();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (var i = 1; i < E.laser.length; i++) {
        var q0 = E.laser[i - 1], q1 = E.laser[i]; if (q1.br) continue;
        var life = 1 - (now - q1.t) / 900; if (life <= 0) continue;
        ctx.strokeStyle = "rgba(224,27,36," + life.toFixed(3) + ")"; ctx.lineWidth = (2 + 4 * life) * k;
        ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.stroke();
      }
    }
    ctx.restore();
  };
  P.renderOptions = function (extra) { var o = { faded: this.faded }; for (var k in extra) o[k] = extra[k]; return o; };

  /* ---------- Shared controls ---------- */
  function btn(name, title, cls) { return '<button type="button" class="btn flat icon-only sk-btn ' + (cls || "") + '" data-act="' + name + '" title="' + esc(title) + '" aria-label="' + esc(title.replace(/ \(.*\)$/, "")) + '">' + icon(name) + "</button>"; }
  /* A row of tool buttons. tools: list of tool ids. */
  function toolbar(host, E, tools, extra) {
    var html = tools.map(function (t) {
      var T0 = TOOLS[t]; return '<button type="button" class="btn flat icon-only sk-btn" data-tool="' + t + '" title="' + esc(T0.name + " (" + T0.key + ")") + '" aria-label="' + esc(T0.name) + '" aria-pressed="false">' + icon(t) + "</button>";
    }).join("");
    if (extra && extra.lock) html += '<span class="sk-sep"></span><button type="button" class="btn flat icon-only sk-btn" data-act="lock" title="Keep the Tool After Drawing" aria-label="Keep the tool after drawing" aria-pressed="false">' + icon("lock") + "</button>";
    host.innerHTML = html;
    host.classList.add("sk-toolbar"); host.setAttribute("role", "toolbar"); host.setAttribute("aria-label", "Drawing tools");
    host.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tool === "image") { if (E.o.pickImage) E.o.pickImage(null); return; }
      if (b.dataset.tool) E.setTool(b.dataset.tool);
      if (b.dataset.act === "lock") { E.lockTool = !E.lockTool; b.setAttribute("aria-pressed", String(E.lockTool)); }
    });
    function sync() { host.querySelectorAll("[data-tool]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tool === E.tool)); }); }
    E.on(sync); sync();
  }
  function swatches(key, list, cur) {
    return '<div class="sk-swatches" role="group" data-key="' + key + '">' + list.map(function (s) {
      var bg = s.c === "none" ? "" : s.c === "ink" ? "var(--sk-ink)" : s.c === "paper" ? "#ffffff" : s.c;
      return '<button type="button" class="sk-swatch' + (s.c === "none" ? " none" : "") + '" data-val="' + s.c + '" title="' + esc(s.name) + '" aria-label="' + esc(s.name) + '" aria-pressed="' + (s.c === cur) + '" style="' + (bg ? "--c:" + bg : "") + '"></button>';
    }).join("") + '<label class="sk-swatch custom" title="Other Colour"><input type="color" aria-label="Other colour" data-key="' + key + '"></label></div>';
  }
  function choice(key, items) {
    return '<div class="toggle-group sk-choice" role="group" data-key="' + key + '">' + items.map(function (it) {
      return '<button type="button" data-val="' + esc(JSON.stringify(it.v)) + '" title="' + esc(it.t || it.l) + '" aria-label="' + esc(it.t || it.l) + '" aria-pressed="false">' + (it.i ? icon(it.i, it.x) : esc(it.l)) + "</button>";
    }).join("") + "</div>";
  }
  /* The style controls. They show what fits the selection, or the tool in hand.
     o.compact lays them out in one wrapping row. o.actions adds layer and align buttons. */
  function stylePanel(host, E, o) {
    o = o || {};
    var headsList = [{ v: "none", l: "None" }, { v: "arrow", l: "Arrow" }, { v: "triangle", l: "Triangle" }, { v: "dot", l: "Dot" }, { v: "bar", l: "Bar" }];
    var sections = [
      { id: "stroke", title: "Stroke", html: swatches("stroke", STROKES, E.style.stroke) },
      { id: "fill", title: "Fill", html: swatches("fill", FILLS, E.style.fill) },
      { id: "sw", title: "Width", html: choice("sw", [[1, "Thin", 1], [2, "Medium", 1.75], [4, "Bold", 2.75], [7, "Heavy", 4]].map(function (w) { return { v: w[0], t: w[1], i: "solid", x: ' style="stroke-width:' + w[2] + 'px"' }; })) },
      { id: "dash", title: "Line", html: choice("dash", [{ v: "solid", i: "solid", t: "Solid" }, { v: "dashed", i: "dashed", t: "Dashed" }, { v: "dotted", i: "dotted", t: "Dotted" }]) },
      { id: "round", title: "Corners", html: choice("round", [{ v: false, i: "sharp", t: "Sharp" }, { v: true, i: "rounded", t: "Round" }]) },
      { id: "curve", title: "Path", html: choice("curve", [{ v: false, i: "straight", t: "Straight" }, { v: true, i: "curve", t: "Curved" }]) },
      { id: "heads", title: "Ends", html: '<div class="sk-heads"><label><span>Start</span><select class="entry" data-key="startHead">' + headsList.map(function (h) { return '<option value="' + h.v + '">' + h.l + "</option>"; }).join("") + '</select></label><label><span>End</span><select class="entry" data-key="endHead">' + headsList.map(function (h) { return '<option value="' + h.v + '">' + h.l + "</option>"; }).join("") + "</select></label></div>" },
      { id: "fontSize", title: "Text size", html: choice("fontSize", [{ v: 16, l: "S", t: "Small" }, { v: 20, l: "M", t: "Medium" }, { v: 28, l: "L", t: "Large" }, { v: 40, l: "XL", t: "Extra large" }]) },
      { id: "opacity", title: "Opacity", html: '<input type="range" min="10" max="100" step="5" data-key="opacity" aria-label="Opacity">' }
    ];
    if (o.actions) {
      sections.push({ id: "layers", title: "Layers", html: '<div class="sk-row">' + btn("back", "Send to Back (Ctrl+Shift+[)") + btn("backward", "Send Backward (Ctrl+[)") + btn("forward", "Bring Forward (Ctrl+])") + btn("front", "Bring to Front (Ctrl+Shift+])") + "</div>" });
      sections.push({ id: "align", title: "Align", html: '<div class="sk-row">' + btn("alignLeft", "Align Left") + btn("alignCenter", "Align Centre") + btn("alignRight", "Align Right") + btn("alignTop", "Align Top") + btn("alignMiddle", "Align Middle") + btn("alignBottom", "Align Bottom") + "</div>" });
      sections.push({ id: "actions", title: "Actions", html: '<div class="sk-row">' + btn("duplicate", "Duplicate (Ctrl+D)") + btn("group", "Group (Ctrl+G)") + btn("ungroup", "Ungroup (Ctrl+Shift+G)") + btn("trash", "Delete (Delete)", "destructive-text") + "</div>" });
    }
    /* o.basic lists the sections that always show; the rest wait behind a More Options button. */
    var basic = o.basic || null, moreOpen = false;
    host.classList.add("sk-panel"); if (o.compact) host.classList.add("compact"); if (o.row) host.classList.add("row");
    host.innerHTML = sections.map(function (s) { return '<div class="sk-sec" data-sec="' + s.id + '"><div class="sk-sec-title">' + s.title + "</div>" + s.html + "</div>"; }).join("") +
      (basic ? '<button type="button" class="btn flat icon-only sk-btn sk-more" data-act="more" title="More Options" aria-label="More Options" aria-expanded="false">' + icon("more") + "</button>" : "");
    sections.forEach(function (s) { var g = host.querySelector('[data-sec="' + s.id + '"] [role="group"]'); if (g) g.setAttribute("aria-label", s.title); });
    host.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var grp = b.closest("[data-key]");
      if (grp && b.dataset.val != null) {
        var v = grp.classList.contains("sk-swatches") ? b.dataset.val : JSON.parse(b.dataset.val);
        E.setStyle(grp.dataset.key, v); return;
      }
      var a = b.dataset.act;
      if (a === "more") { moreOpen = !moreOpen; sync(); return; }
      if (a === "front" || a === "back" || a === "forward" || a === "backward") E.order(a);
      else if (a && a.indexOf("align") === 0) E.align(a.slice(5).toLowerCase());
      else if (a === "duplicate") E.duplicate();
      else if (a === "group") E.group(true);
      else if (a === "ungroup") E.group(false);
      else if (a === "trash") E.remove(E.sel.slice());
    });
    host.addEventListener("change", function (e) {
      var t = e.target, key = t.dataset.key; if (!key) return;
      if (t.type === "color") E.setStyle(key, t.value);
      else if (t.tagName === "SELECT") E.setStyle(key, t.value);
    });
    host.addEventListener("input", function (e) { if (e.target.dataset.key === "opacity") E.setStyle("opacity", +e.target.value / 100); });
    function sync() {
      var sel = E.selected(), types = {};
      if (sel.length) sel.forEach(function (s) { types[s.type] = 1; });
      else if (E.tool !== "select" && E.tool !== "hand" && E.tool !== "eraser" && E.tool !== "laser") types[E.tool] = 1;
      var any = Object.keys(types).length > 0, has = function (list) { return list.some(function (t) { return types[t]; }); };
      var cur = sel.length ? sel[sel.length - 1] : E.style;
      var show = {
        stroke: has(["rect", "ellipse", "diamond", "line", "arrow", "pen", "text", "marker", "highlight"]),
        fill: has(["rect", "ellipse", "diamond", "note"]),
        sw: has(["rect", "ellipse", "diamond", "line", "arrow", "pen", "marker", "highlight"]),
        dash: has(["rect", "ellipse", "diamond", "line", "arrow"]),
        round: has(["rect"]), curve: has(["line", "arrow"]), heads: has(["line", "arrow"]),
        fontSize: has(["text", "rect", "ellipse", "diamond", "note"]) || sel.some(function (s) { return s.text; }),
        opacity: any && !has(["pixelate"]) || (any && Object.keys(types).length > 1),
        layers: sel.length > 0, align: sel.length > 1, actions: sel.length > 0
      };
      var shown = 0, extra = 0;
      host.querySelectorAll(".sk-sec").forEach(function (sec) {
        var id = sec.dataset.sec, isBasic = !basic || basic.indexOf(id) >= 0;
        if (show[id] && !isBasic) extra++;
        sec.hidden = !show[id] || (!isBasic && !moreOpen);
        if (!sec.hidden) shown++;
      });
      var more = host.querySelector(".sk-more");
      if (more) { more.hidden = !extra; more.setAttribute("aria-expanded", String(moreOpen && extra > 0)); }
      host.classList.toggle("more-open", moreOpen && extra > 0);
      host.hidden = !any || !shown;
      host.querySelectorAll("[data-key]").forEach(function (g) {
        var key = g.dataset.key, val = cur[key] != null ? cur[key] : E.style[key];
        if (key === "stroke" && cur.type === "highlight") val = cur.stroke;
        if (g.tagName === "SELECT") { g.value = val || "none"; return; }
        if (g.tagName === "INPUT") { if (g.type === "range") g.value = Math.round((val == null ? 1 : val) * 100); return; }
        g.querySelectorAll("button[data-val]").forEach(function (b) {
          var bv = g.classList.contains("sk-swatches") ? b.dataset.val : JSON.parse(b.dataset.val);
          b.setAttribute("aria-pressed", String(bv === val));
        });
      });
    }
    E.on(sync); sync();
    return { sync: sync };
  }

  function theme() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  /* Call fn when the light or dark style changes. */
  function onTheme(fn) {
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", fn); }
  }

  window.Sketch = {
    theme: theme, onTheme: onTheme,
    FONT: FONT, DEFAULTS: DEFAULTS, STROKES: STROKES, FILLS: FILLS, TOOLS: TOOLS, INK: INK, PAPER: PAPER,
    uid: uid, make: make, draw: draw, render: render, toSVG: toSVG, toCanvas: toCanvas, bounds: bounds, boundsAll: boundsAll,
    hit: hit, updateBindings: updateBindings, measure: measure, wrap: wrap, fitText: fitText, color: color,
    imageData: imageData, imageFor: imageFor, onImageLoad: onImageLoad, icon: icon, Editor: Editor, toolbar: toolbar, stylePanel: stylePanel
  };
})();
