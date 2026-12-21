/* Peti core: header bar, primary menu, theme, toasts and small helpers shared by every page. */
(function () {
  "use strict";

  // The site root, worked out from this script's own address, so the site works in any folder.
  var scriptSrc = document.currentScript && document.currentScript.src;
  var ROOT = scriptSrc ? scriptSrc.replace(/assets\/js\/core\.js(\?.*)?$/, "") : "./";

  /* ---------- Theme ---------- */
  var THEME_KEY = "toolbox:theme";
  function applyTheme(mode) {
    if (mode === "light" || mode === "dark") document.documentElement.setAttribute("data-theme", mode);
    else document.documentElement.removeAttribute("data-theme");
  }
  var URL_THEME = (location.search.match(/[?&]theme=(light|dark)\b/) || [])[1];
  if (URL_THEME) applyTheme(URL_THEME);
  else { try { applyTheme(localStorage.getItem(THEME_KEY) || "system"); } catch (e) { /* storage off */ } }
  var SIDEBAR_KEY = "toolbox:sidebar";
  try { if (localStorage.getItem(SIDEBAR_KEY) === "hidden") document.documentElement.classList.add("sidebar-off"); } catch (e) { /* storage off */ }

  /* The site's text is Lexend. Some tools still draw Inter onto pictures, so load it early for them. */
  try { if (document.fonts && document.fonts.load) ["400", "600", "800"].forEach(function (w) { document.fonts.load(w + " 16px Inter").catch(function () {}); }); } catch (e) { /* fonts API off */ }

  /* ---------- Icons: Regular outline, 16px grid, 1.8px round lines (Taara UI) ---------- */
  var ICONS = {
    "go-previous": "M10 3 5 8l5 5",
    "go-next": "M6 3l5 5-5 5",
    "menu": "M2.5 4h11M2.5 8h11M2.5 12h11",
    "sidebar-show": "M3 2.5h10A1.5 1.5 0 0 1 14.5 4v8a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 12V4A1.5 1.5 0 0 1 3 2.5zM6 2.5v11",
    "search": "M7 2.25a4.75 4.75 0 1 1 0 9.5 4.75 4.75 0 0 1 0-9.5zM10.5 10.5l3.5 3.5",
    "sun": "M8 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM8 1.5v1.25M8 13.25v1.25M1.5 8h1.25M13.25 8h1.25M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9",
    "moon": "M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a6 6 0 1 0 7.1 7.1z",
    "monitor": "M2.5 2.75h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM5.5 14.25h5M8 11.75v2.5",
    "grid": "M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z",
    "heart": "M8 13.5s-5.5-3.2-5.5-7A2.9 2.9 0 0 1 8 5.1a2.9 2.9 0 0 1 5.5 1.4c0 3.8-5.5 7-5.5 7z",
    "lock": "M4 7.25h8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zM5.5 7.25V5a2.5 2.5 0 0 1 5 0v2.25",
    "home": "M2.5 7 8 2.5 13.5 7v6a.5.5 0 0 1-.5.5h-3v-4h-4v4H3a.5.5 0 0 1-.5-.5z",
    "globe": "M8 1.75a6.25 6.25 0 1 1 0 12.5 6.25 6.25 0 0 1 0-12.5zM1.75 8h12.5M8 1.75c1.7 1.7 2.5 3.9 2.5 6.25S9.7 12.55 8 14.25C6.3 12.55 5.5 10.35 5.5 8S6.3 3.45 8 1.75z",
    "copy": "M6 5.5h6.5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1zM11 5.5V3.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1V10a1 1 0 0 0 1 1H5",
    "download": "M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11",
    "trash": "M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.1a1 1 0 0 0 1 .9h4.6a1 1 0 0 0 1-.9L12 4M6.75 7v4M9.25 7v4",
    "add": "M8 2.5v11M2.5 8h11",
    "close": "M3.5 3.5l9 9M12.5 3.5l-9 9",
    "refresh": "M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2v3.5H10",
    "swap": "M5 13V3M2.5 5.5 5 3l2.5 2.5M11 3v10M8.5 10.5 11 13l2.5-2.5",
    "folder": "M1.75 4a1 1 0 0 1 1-1h3.5l1.5 1.5h5.5a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-10.5a1 1 0 0 1-1-1z",
    "up": "M3.5 10 8 5.5l4.5 4.5",
    "down": "M3.5 6 8 10.5 12.5 6",
    "play": "M5 3v10l8-5z",
    "pause": "M5.5 3.5v9M10.5 3.5v9",
    "check": "M3 8.5l3 3 7-7",
    "warning": "M8 2 14.5 13.5h-13zM8 6.5v3M8 11.75v.01",
    "camera": "M5.5 3h5l1 1.5h2a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1h2zM8 6.25a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5z",
    "mic": "M8 1.75a2 2 0 0 1 2 2v3.5a2 2 0 0 1-4 0v-3.5a2 2 0 0 1 2-2zM4 7.5a4 4 0 0 0 8 0M8 11.5V14",
    "barcode": "M2 3v10M4.5 3v10M7 3v10M9 3v10M11.5 3v10M14 3v10",
    "image": "M3 2.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM2 11l3.5-3.5 3 3 2-2L14 12M10.5 5.5v.01",
    "portrait": "M3 2h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM8 4.75a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM4.75 14a3.25 3.25 0 0 1 6.5 0",
    "pdf": "M4 1.5h5L12.5 5v8.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM9 1.5V5h3.5M5.5 8.5h4.5M5.5 11h4.5",
    "pen": "M11 2.5l2.5 2.5L6 12.5l-3.5 1 1-3.5zM9.5 4l2.5 2.5",
    "text": "M3 13.5 8 2.5l5 11M5 9.5h6",
    "code": "M5.5 4 1.5 8l4 4M10.5 4l4 4-4 4",
    "calculator": "M4 1.5h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM5.5 4.5h5M5.5 8h.01M8 8h.01M10.5 8h.01M5.5 11h.01M8 11h.01M10.5 11h.01",
    "money": "M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM10 5.5H7.25a1.25 1.25 0 0 0 0 2.5h1.5a1.25 1.25 0 0 1 0 2.5H6M8 4.25v1.25M8 10.5v1.25",
    "clock": "M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM8 4.5V8l2.5 2.5",
    "share": "M12 1.75a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM4 6.25a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM12 10.75a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM5.5 7.1l5-2.6M5.5 8.9l5 2.6",
    "star": "M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z",
    "info": "M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM8 7v4.25M8 4.75v.01",
    "external": "M6.5 3H3.5a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1H12a1 1 0 0 0 1-1V9.5M9.5 2.5h4v4M13.5 2.5 7.5 8.5",
    "shapes": "M2 2h6v6H2zM11.5 8a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
    "keyboard": "M2 3.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM4 6.5h.01M6.5 6.5h.01M9 6.5h.01M11.5 6.5h.01M5 9.5h6"
  };
  function icon(name, cls) {
    var d = ICONS[name] || ICONS.info;
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  /* ---------- Small DOM helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function h(html) { var t = document.createElement("template"); t.innerHTML = String(html).trim(); return t.content.firstElementChild; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Registry lookups ---------- */
  function toolById(id) { return (window.TOOLS || []).filter(function (t) { return t.id === id; })[0]; }
  function categoryById(id) { return (window.CATEGORIES || []).filter(function (c) { return c.id === id; })[0]; }
  function toolHref(t) { return ROOT + "tools/" + (t.path ? t.path.replace(/\/(\?|$)/, "/index.html$1") : t.id + "/index.html"); }
  /* Each tool has its own icon, drawn on Taara's app-icon template. */
  function toolIconSrc(t) { return ROOT + "assets/tool-icons/" + (typeof t === "string" ? t : t.id) + ".svg"; }
  function toolIcon(t, size, cls) {
    size = size || 48;
    return '<img class="tool-icon ' + (cls || "") + '" src="' + toolIconSrc(t) + '" width="' + size + '" height="' + size + '" alt="" loading="lazy" decoding="async">';
  }

  /* ---------- Toasts ---------- */
  var toastTimer = null;
  function toast(message, opts) {
    opts = opts || {};
    var overlay = $(".toast-overlay");
    if (!overlay) overlay = h('<div class="toast-overlay" role="status" aria-live="polite"></div>');
    var host = $("dialog[open]") || document.body;
    if (overlay.parentNode !== host) host.appendChild(overlay);
    overlay.innerHTML = "";
    var el = h('<div class="toast"><span></span></div>');
    el.querySelector("span").textContent = message;
    if (opts.action) {
      var b = h('<button class="btn small"></button>');
      b.textContent = opts.action;
      b.addEventListener("click", function () { overlay.innerHTML = ""; if (opts.onAction) opts.onAction(); });
      el.appendChild(b);
    }
    var close = h('<button class="btn circular small" title="Close" aria-label="Close">' + icon("close") + "</button>");
    close.addEventListener("click", function () { overlay.innerHTML = ""; });
    el.appendChild(close);
    overlay.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, opts.timeout || 3500);
  }

  /* ---------- Time zones ---------- */
  var zoneList;
  function timeZones() {
    if (!zoneList) {
      try { zoneList = Intl.supportedValuesOf("timeZone").slice(); } catch (e) { zoneList = ["America/New_York", "America/Toronto", "America/Vancouver", "America/Los_Angeles", "Europe/London", "Europe/Paris", "Europe/Berlin", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"]; }
      if (zoneList.indexOf("UTC") < 0) zoneList.unshift("UTC");
    }
    return zoneList.slice();
  }

  /* ---------- Clipboard and downloads ---------- */
  function copy(text, message) {
    function done() { toast(message || "Copied to clipboard"); }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    }
    fallback();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Could not copy. Select the text and copy it yourself."); }
      document.body.removeChild(ta);
    }
    return Promise.resolve();
  }
  function download(data, filename) {
    var url = typeof data === "string" ? data : URL.createObjectURL(data);
    var a = document.createElement("a");
    a.href = url; a.download = filename || "download";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    if (typeof data !== "string") setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  /* Copy a canvas as a PNG picture. The blob is passed as a promise, which Safari needs. */
  function copyImage(canvas, message) {
    if (!navigator.clipboard || !window.ClipboardItem) { toast("This browser can't copy pictures. Use Download instead."); return Promise.resolve(false); }
    return navigator.clipboard.write([new ClipboardItem({ "image/png": canvasBlob(canvas) })])
      .then(function () { toast(message || "Picture copied"); return true; }, function () { toast("Could not copy the picture. Use Download instead."); return false; });
  }
  function textBlob(text, type) { return new Blob([text], { type: (type || "text/plain") + ";charset=utf-8" }); }

  /* ---------- Loading vendor scripts on demand ---------- */
  var loaded = {};
  function loadScript(path) {
    var url = /^https?:/.test(path) ? path : ROOT + path;
    if (!loaded[url]) {
      loaded[url] = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = url; s.async = true;
        s.onload = function () { resolve(); };
        s.onerror = function () { delete loaded[url]; reject(new Error("Could not load " + path)); };
        document.head.appendChild(s);
      });
    }
    return loaded[url];
  }
  function loadModule(path) { return import(ROOT + path); }
  var pdfjsPromise = null;
  function loadPdfJs() {
    if (!pdfjsPromise) {
      pdfjsPromise = loadModule("vendor/pdf.min.mjs").then(function (m) {
        m.GlobalWorkerOptions.workerSrc = ROOT + "vendor/pdf.worker.min.mjs";
        /* Pages that use the 14 basic PDF fonts need these font files to show their text. */
        var fonts = new URL(ROOT + "vendor/standard_fonts/", location.href).href;
        return Object.assign({}, m, { getDocument: function (src) { if (src && !src.standardFontDataUrl) src.standardFontDataUrl = fonts; return m.getDocument(src); } });
      });
    }
    return pdfjsPromise;
  }

  /* ---------- Files and pictures ---------- */
  function readAs(file, how) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = function () { reject(r.error); };
      r[how](file);
    });
  }
  function readText(file) { return file.text ? file.text() : readAs(file, "readAsText"); }
  function readDataURL(file) { return readAs(file, "readAsDataURL"); }
  function readArrayBuffer(file) { return file.arrayBuffer ? file.arrayBuffer() : readAs(file, "readAsArrayBuffer"); }
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var url = typeof src === "string" ? src : URL.createObjectURL(src);
      var img = new Image();
      img.decoding = "async";
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error("This picture could not be opened")); };
      img.src = url;
    });
  }
  function isHeic(f) { return /\.(heic|heif)$/i.test(f.name || "") || /heic|heif/i.test(f.type || ""); }
  /* Opens any picture file the browser can show, plus HEIC photos from iPhones. */
  function decodeImage(file) {
    if (file && isHeic(file)) {
      return loadScript("vendor/heic2any.min.js").then(function () {
        return window.heic2any({ blob: file, toType: "image/png" });
      }).then(function (b) { return loadImage(Array.isArray(b) ? b[0] : b); });
    }
    return loadImage(file);
  }
  function canvasBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error("Could not save the picture")); }, type || "image/png", quality);
    });
  }
  function baseName(name) { return String(name || "file").replace(/\.[^.]+$/, ""); }
  function safeName(s, fallback) {
    var n = String(s == null ? "" : s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_").replace(/\s+/g, " ").trim().slice(0, 80);
    return n || fallback || "file";
  }
  function uniqueNamer() {
    var used = {};
    return function (name) {
      var stem = name.replace(/(\.[^.]+)$/, ""), ext = (name.match(/\.[^.]+$/) || [""])[0];
      var n = name, i = 2;
      while (used[n.toLowerCase()]) { n = stem + " (" + i + ")" + ext; i++; }
      used[n.toLowerCase()] = true;
      return n;
    };
  }
  function zipAndDownload(files, zipName, onProgress) {
    return loadScript("vendor/jszip.min.js").then(function () {
      var zip = new window.JSZip();
      var name = uniqueNamer();
      files.forEach(function (f) { zip.file(name(f.name), f.blob); });
      return zip.generateAsync({ type: "blob" }, function (m) { if (onProgress) onProgress(m.percent); });
    }).then(function (blob) { download(blob, zipName); return blob; });
  }

  /* Drop target + file chooser. el gets the dragging class while files hover over it. */
  function dropzone(el, opts) {
    var input = document.createElement("input");
    input.type = "file"; input.hidden = true;
    if (opts.accept) input.accept = opts.accept;
    if (opts.multiple) input.multiple = true;
    document.body.appendChild(input);
    input.addEventListener("change", function () {
      if (input.files && input.files.length) opts.onFiles(Array.prototype.slice.call(input.files));
      input.value = "";
    });
    el.classList.add("drop-target");
    if (el.classList.contains("dropzone") && !el.hasAttribute("tabindex") && !el.querySelector("button, a[href], input:not([type=file]), select, textarea")) {
      el.setAttribute("tabindex", "0"); el.setAttribute("role", "button");
      if (!el.getAttribute("aria-label")) { var t = el.querySelector(".dz-title"); el.setAttribute("aria-label", (t ? t.textContent : "Choose a file").trim()); }
      el.addEventListener("keydown", function (e) {
        if (e.target !== el) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); }
      });
      el.addEventListener("click", function () { input.click(); });
    }
    var depth = 0;
    el.addEventListener("dragenter", function (e) { e.preventDefault(); depth++; el.classList.add("dragging"); });
    el.addEventListener("dragover", function (e) { e.preventDefault(); });
    el.addEventListener("dragleave", function () { depth--; if (depth <= 0) { depth = 0; el.classList.remove("dragging"); } });
    el.addEventListener("drop", function (e) {
      e.preventDefault(); depth = 0; el.classList.remove("dragging");
      var files = Array.prototype.slice.call(e.dataTransfer.files || []);
      if (!opts.multiple) files = files.slice(0, 1);
      if (files.length) opts.onFiles(files);
    });
    if (opts.paste) {
      document.addEventListener("paste", function (e) {
        var items = (e.clipboardData && e.clipboardData.files) ? Array.prototype.slice.call(e.clipboardData.files) : [];
        if (items.length) { opts.onFiles(opts.multiple ? items : items.slice(0, 1)); }
      });
    }
    return { open: function () { input.click(); }, input: input };
  }

  /* ---------- Numbers ---------- */
  function num(v, fallback) {
    if (typeof v === "number") return isFinite(v) ? v : (fallback == null ? NaN : fallback);
    var n = parseFloat(String(v == null ? "" : v).replace(/[, _]/g, ""));
    return isFinite(n) ? n : (fallback == null ? NaN : fallback);
  }
  function fmt(n, digits, locale) {
    if (!isFinite(n)) return "–";
    return Number(n).toLocaleString(locale || undefined, { maximumFractionDigits: digits == null ? 2 : digits, minimumFractionDigits: 0 });
  }
  /* Money for any country: the visitor's own currency first, formatted the way their browser does it. */
  var LOCALE = (navigator.languages && navigator.languages[0]) || navigator.language || "en-US";
  var REGION = (function () { try { return (new Intl.Locale(LOCALE).maximize().region || "US").toUpperCase(); } catch (e) { var m = /-([A-Za-z]{2})\b/.exec(LOCALE); return m ? m[1].toUpperCase() : "US"; } })();
  var EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK";
  var REGION_CUR = { US: "USD", CA: "CAD", GB: "GBP", AU: "AUD", NZ: "NZD", JP: "JPY", CN: "CNY", HK: "HKD", SG: "SGD", KR: "KRW", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", HU: "HUF", MX: "MXN", BR: "BRL", AR: "ARS", CL: "CLP", CO: "COP", ZA: "ZAR", NG: "NGN", KE: "KES", EG: "EGP", AE: "AED", SA: "SAR", IL: "ILS", TR: "TRY", PH: "PHP", ID: "IDR", MY: "MYR", TH: "THB", VN: "VND", TW: "TWD", PK: "PKR", BD: "BDT", LK: "LKR", NP: "NPR", RU: "RUB", UA: "UAH", RO: "RON" };
  var COMMON = ["USD", "EUR", "GBP", "JPY", "CNY", "CAD", "AUD", "CHF", "HKD", "SGD", "NZD", "KRW", "SEK", "NOK", "DKK", "PLN", "MXN", "BRL", "ZAR", "AED", "SAR", "TRY", "ILS", "THB", "MYR", "IDR", "PHP", "VND", "TWD", "CZK", "HUF", "RON", "CLP", "COP", "ARS", "NGN", "KES", "EGP", "PKR", "BDT", "LKR", "NPR", "UAH"];
  var HOME_CUR = REGION_CUR[REGION] || (EURO.indexOf(REGION) >= 0 ? "EUR" : "USD");
  function validCur(c) { try { (0).toLocaleString("en", { style: "currency", currency: c }); return /^[A-Z]{3}$/.test(c); } catch (e) { return false; } }
  function money(n, cur, digits) {
    if (!isFinite(n)) return "–";
    cur = cur && validCur(cur) ? cur : HOME_CUR;
    var o = { style: "currency", currency: cur };
    if (digits != null) { o.maximumFractionDigits = digits; o.minimumFractionDigits = digits; } else { o.maximumFractionDigits = 0; o.minimumFractionDigits = 0; }
    try { return Number(n).toLocaleString(LOCALE, o); } catch (e) { return Number(n).toLocaleString(undefined, o); }
  }
  /* Options for a currency menu: the visitor's own currency, the common ones, then every other one the browser knows. */
  function currencyOptions(selected) {
    selected = selected && validCur(selected) ? selected : HOME_CUR;
    var names = null; try { names = new Intl.DisplayNames([LOCALE, "en"], { type: "currency" }); } catch (e) { /* old browser */ }
    var all = []; try { all = Intl.supportedValuesOf("currency"); } catch (e) { all = []; }
    var list = [HOME_CUR].concat(COMMON, all, [selected]).filter(function (c, i, a) { return a.indexOf(c) === i; });
    function sym(c) { try { var p = (0).toLocaleString(LOCALE, { style: "currency", currency: c, currencyDisplay: "narrowSymbol" }).replace(/[\d\s.,\u00a0\u202f]/g, ""); return p && p !== c ? " (" + p + ")" : ""; } catch (e) { return ""; } }
    function opt(c) { var n = names ? names.of(c) : c; return '<option value="' + c + '"' + (c === selected ? " selected" : "") + ">" + esc(c + " · " + n + sym(c)) + "</option>"; }
    var top = [HOME_CUR].concat(COMMON).filter(function (c, i, a) { return a.indexOf(c) === i; }), rest = list.filter(function (c) { return top.indexOf(c) < 0; });
    return '<optgroup label="Common">' + top.map(opt).join("") + "</optgroup>" + (rest.length ? '<optgroup label="All currencies">' + rest.map(opt).join("") + "</optgroup>" : "");
  }
  /* Letter paper in the US, Canada and a few others; A4 everywhere else. */
  var PAPER = /^(US|CA|MX|PH|CL|CO|VE|GT|PR)$/.test(REGION) ? "letter" : "a4";
  /* ---------- Small charts (SVG, follows the theme) ---------- */
  var CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
  /* parts: [{ label, value, color? }]. Draws a ring with a legend. */
  function donut(el, parts, center) {
    var total = parts.reduce(function (s, p) { return s + Math.max(0, p.value || 0); }, 0);
    var R = 52, C = 2 * Math.PI * R, off = 0, segs = "";
    parts.forEach(function (p, i) {
      var v = Math.max(0, p.value || 0), len = total ? v / total * C : 0, col = p.color || CHART_COLORS[i % 4];
      if (len > 0.01) segs += '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + col + '" stroke-width="22" stroke-dasharray="' + Math.max(0, len - (parts.length > 1 ? 1.5 : 0)) + " " + C + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"><title>' + esc(p.label) + "</title></circle>";
      off += len;
    });
    var legend = parts.map(function (p, i) {
      var v = Math.max(0, p.value || 0);
      return '<li><span class="swatch" style="background:' + (p.color || CHART_COLORS[i % 4]) + '"></span><span class="legend-label">' + esc(p.label) + '</span><span class="legend-value">' + esc(p.text || fmt(v)) + (total ? ' <span class="dim-label">' + fmt(v / total * 100, 0) + "%</span>" : "") + "</span></li>";
    }).join("");
    el.innerHTML = '<div class="chart-donut"><svg viewBox="0 0 140 140" role="img" aria-label="' + esc(parts.map(function (p) { return p.label; }).join(", ")) + '">' +
      '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="var(--progress-track)" stroke-width="22"/>' + segs +
      (center ? '<text x="70" y="75" text-anchor="middle" class="chart-center">' + esc(center) + "</text>" : "") +
      '</svg><ul class="chart-legend">' + legend + "</ul></div>";
  }
  /* rows: [{ label, values: [a, b, ...] }] stacked bars; names: series names; money: formatter for the tooltip. */
  function bars(el, rows, names, format) {
    format = format || function (v) { return fmt(v); };
    var max = rows.reduce(function (m, r) { return Math.max(m, r.values.reduce(function (s, v) { return s + Math.max(0, v); }, 0)); }, 0) || 1;
    var n = rows.length, W = 320, H = 150, gap = n > 30 ? 1 : 3, bw = Math.max(1, (W - gap * (n - 1)) / Math.max(1, n)), out = "";
    rows.forEach(function (r, i) {
      var x = i * (bw + gap), y = H, tip = r.label + ": " + r.values.map(function (v, j) { return names[j] + " " + format(v); }).join(", ");
      out += "<g><title>" + esc(tip) + "</title>";
      r.values.forEach(function (v, j) {
        var h = Math.max(0, v) / max * (H - 4);
        y -= h; out += '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="' + Math.min(3, bw / 3).toFixed(1) + '" fill="' + CHART_COLORS[j % 4] + '"/>';
      });
      out += "</g>";
    });
    var every = Math.ceil(n / 6), ticks = rows.map(function (r, i) { return ((i % every === 0 && (i === 0 || n - 1 - i >= every)) || i === n - 1) ? '<span style="left:' + ((i * (bw + gap) + bw / 2) / W * 100).toFixed(2) + '%">' + esc(r.label) + "</span>" : ""; }).join("");
    el.innerHTML = '<div class="chart-bars"><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(names.join(", ")) + '">' + out + '</svg><div class="chart-ticks">' + ticks + '</div><ul class="chart-legend row-legend">' +
      names.map(function (nm, j) { return '<li><span class="swatch" style="background:' + CHART_COLORS[j % 4] + '"></span>' + esc(nm) + "</li>"; }).join("") + "</ul></div>";
  }
  function fmtBytes(b) {
    if (!isFinite(b)) return "–";
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
  }

  /* ---------- CSV ---------- */
  function guessDelimiter(text) {
    var line = text.split(/\r?\n/)[0] || "";
    var best = ",", count = 0;
    [",", ";", "\t", "|"].forEach(function (d) { var c = line.split(d).length; if (c > count) { count = c; best = d; } });
    return best;
  }
  function parseCSV(text, delimiter) {
    text = String(text || "").replace(/^﻿/, "");
    var d = delimiter || guessDelimiter(text);
    var rows = [], row = [], field = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"') q = true;
      else if (c === d) { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ""); });
  }
  function toCSV(rows, delimiter) {
    var d = delimiter || ",";
    return rows.map(function (r) {
      return r.map(function (v) {
        v = v == null ? "" : String(v);
        return /[",\n\r]/.test(v) || v.indexOf(d) >= 0 ? '"' + v.replace(/"/g, '""') + '"' : v;
      }).join(d);
    }).join("\n");
  }

  /* ---------- Misc ---------- */
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms || 200); }; }
  function onInput(container, fn, ms) {
    var f = ms ? debounce(fn, ms) : fn;
    container.addEventListener("input", f);
    container.addEventListener("change", f);
  }
  function params() { return new URLSearchParams(location.search); }
  function store(key, value) {
    var k = "toolbox:" + (document.body.getAttribute("data-tool") || "site") + ":" + key;
    try {
      if (arguments.length < 2) { var v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); }
      localStorage.setItem(k, JSON.stringify(value));
    } catch (e) { return null; }
  }
  /* Round toggle group: buttons with data-value; onChange gets the value. */
  function toggleGroup(el, onChange, initial) {
    var buttons = $$("button", el);
    el.setAttribute("role", "group");
    function select(v, silent) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-value") === v ? "true" : "false"); });
      if (!silent && onChange) onChange(v);
    }
    buttons.forEach(function (b) { b.type = "button"; b.addEventListener("click", function () { select(b.getAttribute("data-value")); }); });
    var first = initial || (buttons.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || buttons[0]).getAttribute("data-value");
    select(first, true);
    return { select: select, value: function () { var b = buttons.filter(function (x) { return x.getAttribute("aria-pressed") === "true"; })[0]; return b && b.getAttribute("data-value"); } };
  }
  var pendingTitle = null;
  function setTitle(name) {
    pendingTitle = name;
    var t = $(".headerbar .title-text");
    if (t) t.textContent = name;
    /* A preset page, such as Car Loan Calculator, shows its own icon. */
    var match = (window.TOOLS || []).filter(function (x) { return x.name === name; })[0];
    if (match) {
      var ic = $(".headerbar .title-icon"); if (ic) ic.src = toolIconSrc(match);
      var fav = document.querySelector('link[rel="icon"]'); if (fav && !EMBED) fav.href = toolIconSrc(match);
    }
    document.title = name + " · " + window.SITE.name;
  }
  var dialogCount = 0;
  /* A modal dialog. It uses the browser's own <dialog> element: showModal() keeps focus inside it,
     closes it on Escape and makes the page behind it inert. */
  function dialog(title, bodyHtml, buttons) {
    var opener = document.activeElement, n = ++dialogCount;
    var host = h('<dialog class="dialog-scrim" aria-labelledby="dlg-title-' + n + '"><div class="dialog"><h2 class="title-2" id="dlg-title-' + n + '"></h2><div class="dialog-body"></div><div class="button-row center" style="margin-top:var(--space-4)"></div></div></dialog>');
    host.querySelector("h2").textContent = title;
    host.querySelector(".dialog-body").innerHTML = bodyHtml;
    var native = typeof host.showModal === "function", done = false;
    function close() {
      if (done) return; done = true;
      if (native && host.open) host.close();
      if (host.parentNode) host.parentNode.removeChild(host);
      document.removeEventListener("keydown", onKey);
      if (opener && opener.focus && document.contains(opener)) opener.focus();
    }
    /* Only for a browser with no showModal(): close on Escape. */
    function onKey(e) { if (e.key === "Escape") close(); }
    (buttons || [{ label: "Close", suggested: true }]).forEach(function (b) {
      var el = h('<button class="btn pill' + (b.suggested ? " suggested" : "") + '"></button>');
      el.textContent = b.label;
      el.addEventListener("click", function () { if (b.onClick && b.onClick(host) === false) return; close(); });
      host.querySelector(".button-row").appendChild(el);
    });
    host.addEventListener("click", function (e) { if (e.target === host) close(); });
    host.addEventListener("close", close);
    document.body.appendChild(host);
    if (native) host.showModal();
    else { host.setAttribute("open", ""); host.setAttribute("role", "dialog"); host.setAttribute("aria-modal", "true"); document.addEventListener("keydown", onKey); }
    var firstBtn = host.querySelector(".button-row .suggested") || host.querySelector(".button-row button");
    if (firstBtn) firstBtn.focus();
    return { close: close, el: host };
  }

  /* ---------- About window ---------- */
  function aboutDialog() {
    var S = window.SITE, A = S.about || {};
    function link(href, title, sub) {
      return '<a class="row" href="' + esc(href) + '" target="_blank" rel="noopener"><span class="row-text"><span class="row-title">' + esc(title) + "</span>" +
        (sub ? '<span class="row-subtitle">' + esc(sub) + "</span>" : "") + '</span><span class="row-suffix">' + icon("external") + "</span></a>";
    }
    function nav(page, title) {
      return '<button class="row" type="button" data-page="' + page + '"><span class="row-text"><span class="row-title">' + esc(title) + '</span></span><span class="row-suffix">' + icon("go-next") + "</span></button>";
    }
    function list(rows) { return '<div class="boxed-list">' + rows.join("") + "</div>"; }
    var main =
      '<div class="about-head"><img src="' + ROOT + 'assets/icon.svg" width="128" height="128" alt="">' +
      '<h2 class="title-1">' + esc(S.name) + "</h2>" +
      '<p class="about-dev">' + esc(S.developer || "Taara") + "</p>" +
      '<button class="btn pill small about-version" type="button" data-page="news" aria-label="Version ' + esc(S.version || "") + ', what is new">' + esc(S.version || "") + "</button></div>" +
      list([link(A.website || S.url, "Website"), link(A.issues, "Report an Issue"), link(A.support, "Support Taara")]) +
      list([nav("news", "What’s New"), nav("credits", "Credits"), nav("legal", "Legal")]);
    var news = (A.news || []).map(function (n) {
      return '<div class="about-news"><p class="about-news-head"><b>' + esc(n.version) + '</b> <span class="dim-label">' + esc(n.date) + "</span></p><ul>" +
        n.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
    var credits =
      '<h3 class="heading">Made by</h3>' + list([link("https://github.com/taara-apps", S.developer || "Taara", "Design and code")]) +
      '<h3 class="heading">Built with</h3>' + list((A.parts || []).map(function (p) { return link(p[2], p[0], p[1]); })) +
      '<p class="caption"><a href="' + ROOT + 'credits.html">All credits</a></p>';
    var legal =
      '<p class="about-legal">' + esc(A.copyright || "") + "</p>" + (A.license ? '<p class="about-legal">' + esc(A.license) + "</p>" : "") + list([A.licenseUrl ? link(A.licenseUrl, A.licenseName || "Licence", "Read the full licence") : "", A.source ? link(A.source, "Source Code", "GitHub") : ""].filter(Boolean)) +
      '<h3 class="heading">Parts from other people</h3>' + list((A.parts || []).map(function (p) { return link(p[2], p[0], p[3]); }));
    var pages = { news: ["What’s New", news], credits: ["Credits", credits], legal: ["Legal", legal] };
    var d = dialog("About " + S.name, '<div class="about-pages"><div class="about-page" data-name="main">' + main + "</div></div>", []);
    var box = d.el.querySelector(".dialog");
    box.classList.add("about-dialog");
    var head = h('<div class="about-bar"><button class="btn flat circular about-back" type="button" aria-label="Back" hidden>' + icon("go-previous") + '</button><span class="about-title"></span><button class="btn flat circular about-close" type="button" aria-label="Close">' + icon("close") + "</button></div>");
    box.insertBefore(head, box.firstChild);
    var holder = box.querySelector(".about-pages"), mainPage = holder.firstChild, scroller = box.querySelector(".dialog-body");
    head.querySelector(".about-close").addEventListener("click", d.close);
    function show(name) {
      var old = holder.querySelector(".about-page.sub");
      if (old) holder.removeChild(old);
      var back = head.querySelector(".about-back"), title = head.querySelector(".about-title");
      if (!name) { mainPage.hidden = false; back.hidden = true; title.textContent = ""; scroller.scrollTop = 0; var r = mainPage.querySelector('[data-page="' + show.last + '"]'); (r || head.querySelector(".about-close")).focus(); return; }
      show.last = name;
      /* Keep the window the same size on every page. */
      if (!box.style.height) box.style.height = box.offsetHeight + "px";
      var pg = h('<div class="about-page sub"></div>');
      pg.innerHTML = pages[name][1];
      mainPage.hidden = true; holder.appendChild(pg);
      back.hidden = false; title.textContent = pages[name][0]; scroller.scrollTop = 0; back.focus();
    }
    head.querySelector(".about-back").addEventListener("click", function () { show(null); });
    holder.addEventListener("click", function (e) { var b = e.target.closest("[data-page]"); if (b) show(b.getAttribute("data-page")); });
    head.querySelector(".about-close").focus();
  }

  /* Buttons with data-copy="id" copy the text or value of that element. */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    var el = document.getElementById(b.getAttribute("data-copy"));
    if (!el) return;
    var v = "value" in el && el.tagName !== "BUTTON" ? el.value : el.textContent;
    if (!v || v === "–") { toast("Nothing to copy yet"); return; }
    copy(v);
  });
  function fillCopyIcons() { $$("[data-copy]").forEach(function (b) { if (!b.innerHTML.trim()) b.innerHTML = icon("copy"); }); }

  /* ---------- Page chrome ---------- */
  var EMBED = /[?&]embed=1\b/.test(location.search);
  if (EMBED) document.documentElement.classList.add("embed");
  function buildChrome() {
    var body = document.body;
    fillCopyIcons();
    if (EMBED) {
      body.appendChild(h('<div class="toast-overlay" role="status" aria-live="polite"></div>'));
      var credit = h('<p class="embed-credit"><a target="_blank" rel="noopener"></a></p>');
      credit.querySelector("a").href = location.href.replace(/([?&])embed=1&?/, "$1").replace(/[?&]$/, "");
      credit.querySelector("a").textContent = "Open in " + window.SITE.name;
      body.appendChild(credit);
      /* Tell the page that holds this widget how tall it is, so it can fit the frame to it. */
      if (window.parent !== window) {
        var lastH = 0;
        var postH = function () {
          var hh = Math.ceil(document.documentElement.getBoundingClientRect().height);
          if (Math.abs(hh - lastH) < 2) return;
          lastH = hh;
          try { window.parent.postMessage({ peti: "height", h: hh }, "*"); } catch (e) { /* ignore */ }
        };
        if (window.ResizeObserver) new ResizeObserver(postH).observe(document.documentElement);
        window.addEventListener("load", postH);
        setTimeout(postH, 50);
      }
      return;
    }
    var toolId = body.getAttribute("data-tool");
    var isHome = body.hasAttribute("data-home");
    var tool = toolId ? toolById(toolId) : null;
    if (tool) {
      try {
        var seen = JSON.parse(localStorage.getItem("toolbox:recent") || "[]").filter(function (x) { return x !== tool.id; });
        seen.unshift(tool.id);
        localStorage.setItem("toolbox:recent", JSON.stringify(seen.slice(0, 12)));
      } catch (e) { /* storage off */ }
    }
    var title = pendingTitle || (tool ? tool.name : window.SITE.name);
    if (!isHome) document.title = title + " · " + window.SITE.name;

    var header = h(
      '<header class="headerbar">' +
        '<div class="start"></div>' +
        '<div class="title-wrap"><h1 class="title"><span class="title-text"></span></h1><span class="title-sub" hidden></span></div>' +
        '<div class="end"></div>' +
      "</header>"
    );
    header.querySelector(".title-text").textContent = title;
    var sub = header.querySelector(".title-sub");
    if (tool) { var cat = categoryById(tool.category); if (cat) { sub.textContent = cat.name; sub.hidden = false; } }
    if (isHome) header.querySelector(".title").insertAdjacentHTML("afterbegin", '<img class="title-brand" src="' + ROOT + 'assets/icon.svg" width="24" height="24" alt="">');
    if (tool) {
      var named = (window.TOOLS || []).filter(function (x) { return x.name === title; })[0] || tool;
      header.querySelector(".title").insertAdjacentHTML("afterbegin", toolIcon(named, 22, "title-icon").replace(' loading="lazy"', ""));
      var fav = document.querySelector('link[rel="icon"]');
      if (fav) fav.href = toolIconSrc(named);
    }
    if (!isHome) {
      var back = h('<a class="btn flat icon-only" title="All Tools" aria-label="All Tools">' + icon("go-previous") + "</a>");
      back.href = ROOT + "index.html";
      header.querySelector(".start").appendChild(back);
    }
    var end = header.querySelector(".end");
    if (isHome) {
      var sb = h('<button class="btn flat icon-only" id="search-toggle" title="Search (Ctrl+F)" aria-label="Search">' + icon("search") + "</button>");
      end.appendChild(sb);
    }
    var anchor = h(
      '<div class="menu-anchor">' +
        '<button class="btn flat icon-only" id="primary-menu-button" title="Main Menu (F10)" aria-label="Main Menu" aria-controls="primary-menu" aria-expanded="false">' + icon("menu") + "</button>" +
        '<div class="popover" id="primary-menu" hidden>' +
          '<div class="style-switcher" role="group" aria-label="Style">' +
            '<button class="sw-light" data-theme="light" title="Light Style">' + icon("sun") + "<span>Light</span></button>" +
            '<button class="sw-system" data-theme="system" title="Follow the System Style">' + icon("monitor") + "<span>System</span></button>" +
            '<button class="sw-dark" data-theme="dark" title="Dark Style">' + icon("moon") + "<span>Dark</span></button>" +
          "</div>" +
          '<a class="menu-item" data-home-link>' + icon("home") + "<span>All Tools</span></a>" +
          '<a class="menu-item" href="' + ROOT + 'tools/widget-maker/index.html">' + icon("grid") + "<span>Website Widgets</span></a>" +
          '<button class="menu-item" data-offline hidden>' + icon("download") + "<span>Use Offline…</span></button>" +
          '<button class="menu-item" data-about>' + icon("info") + "<span>About " + esc(window.SITE.name) + "</span></button>" +
          '<a class="menu-item" href="' + ROOT + 'credits.html">' + icon("heart") + "<span>Credits</span></a><hr>" +
          '<a class="menu-item" href="' + ROOT + 'taara.html">' + icon("external") + "<span>Other Taara Apps</span></a>" +
          '<a class="menu-item" href="https://github.com/taara-apps/peti" target="_blank" rel="noopener">' + icon("code") + "<span>Source Code</span></a>" +
        "</div>" +
      "</div>"
    );
    anchor.querySelector("[data-home-link]").href = ROOT + "index.html";
    end.appendChild(anchor);
    body.insertBefore(header, body.firstChild);
    var main = document.querySelector("main");
    /* Every tool page keeps the home page's sidebar on wide screens, with the tool's group marked,
       so the other tools in that group are one click away. A page marked data-no-sidebar, such as
       Whiteboard, keeps the whole width; its sidebar can still be shown with the sidebar button. */
    var withSide = main && (body.hasAttribute("data-sidebar") || (tool && !body.hasAttribute("data-no-sidebar")));
    if (withSide && body.hasAttribute("data-no-sidebar")) document.documentElement.classList.add("sidebar-off");
    if (withSide) {
      var cats = [{ id: "all", name: "All Tools", icon: "menu" }].concat(window.CATEGORIES || []);
      var side = h('<aside class="sidebar" aria-label="Categories">' +
        '<a class="sidebar-brand" href="' + ROOT + 'index.html"><img src="' + ROOT + 'assets/icon.svg" width="28" height="28" alt=""><span>' + esc(window.SITE.name) + "</span></a>" +
        '<div class="sidebar-label">Tools</div><nav>' + cats.map(function (c) {
          var n = (window.TOOLS || []).filter(function (t) { return c.id === "all" || t.category === c.id; }).length;
          var here = tool && c.id === tool.category && toolId !== "widget-maker" ? ' aria-current="true"' : "";
          return '<a class="nav-row" href="' + ROOT + "index.html" + (c.id === "all" ? "" : "?category=" + c.id) + '"' + here + ">" + icon(c.icon) + "<span>" + esc(c.name) + '</span><span class="count">' + n + "</span></a>";
        }).join("") + "</nav>" +
        '<div class="sidebar-label">More</div>' +
        '<a class="nav-row" href="' + ROOT + 'tools/widget-maker/index.html"' + (toolId === "widget-maker" ? ' aria-current="page"' : "") + '><svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z"/></svg><span>Website Widgets</span></a>' +
        '<a class="nav-row" href="' + ROOT + 'credits.html"><svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM8 7v4.25M8 4.75v.01"/></svg><span>Credits</span></a>' +
        '<a class="sidebar-taara" href="' + ROOT + 'taara.html"><img src="' + ROOT + 'assets/taara/taara-mark.svg" width="28" height="28" alt=""><span><b>A Taara app</b><small>See the other apps</small></span></a>' +
        "</aside>");
      var shell = h('<div class="home-shell"></div>');
      main.parentNode.insertBefore(shell, main);
      shell.appendChild(side); shell.appendChild(main);
      main.style.minWidth = "0";
    }
    /* Sidebar button, like the sidebar-show button in Taara apps. Shown on wide screens only. */
    var sidebarEl = document.querySelector(".home-shell > .sidebar");
    if (sidebarEl) {
      if (!sidebarEl.id) sidebarEl.id = "sidebar";
      var sideBtn = h('<button class="btn flat icon-only sidebar-toggle" type="button" aria-controls="' + sidebarEl.id + '">' + icon("sidebar-show") + "</button>");
      header.querySelector(".start").insertBefore(sideBtn, header.querySelector(".start").firstChild);
      var rootEl = document.documentElement;
      var markSide = function () {
        var shown = !rootEl.classList.contains("sidebar-off");
        var label = shown ? "Hide Sidebar" : "Show Sidebar";
        sideBtn.setAttribute("aria-label", label);
        sideBtn.title = label + " (F9)";
        sideBtn.setAttribute("aria-expanded", shown ? "true" : "false");
        sidebarEl.inert = !shown && matchMedia("(min-width: 900px)").matches;
      };
      var setSide = function (show) {
        if (!show && sidebarEl.contains(document.activeElement)) sideBtn.focus();
        rootEl.classList.add("sidebar-anim");
        rootEl.classList.toggle("sidebar-off", !show);
        try { localStorage.setItem(SIDEBAR_KEY, show ? "shown" : "hidden"); } catch (e) { /* ignore */ }
        markSide();
        clearTimeout(setSide.t);
        setSide.t = setTimeout(function () { rootEl.classList.remove("sidebar-anim"); }, 400);
      };
      markSide();
      sideBtn.addEventListener("click", function () { setSide(rootEl.classList.contains("sidebar-off")); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "F9" && !e.ctrlKey && !e.altKey && !e.metaKey && matchMedia("(min-width: 900px)").matches) {
          e.preventDefault(); setSide(rootEl.classList.contains("sidebar-off"));
        }
      });
      matchMedia("(min-width: 900px)").addEventListener("change", markSide);
    }
    if (main) {
      if (!main.id) main.id = "main";
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      var skip = h('<a class="skip-link" href="#' + main.id + '">Skip to the tool</a>');
      if (isHome) skip.textContent = "Skip to the tools";
      body.insertBefore(skip, header);
    }

    var menuBtn = anchor.querySelector("#primary-menu-button");
    var pop = anchor.querySelector(".popover");
    function setMenu(open, focusBack) {
      var was = !pop.hidden;
      pop.hidden = !open; menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && !was) { var first = pop.querySelector("button, a[href]"); if (first) first.focus(); }
      if (!open && was && focusBack) menuBtn.focus();
    }
    menuBtn.addEventListener("click", function (e) { e.stopPropagation(); setMenu(pop.hidden); });
    document.addEventListener("click", function (e) { if (!anchor.contains(e.target)) setMenu(false); });
    anchor.addEventListener("focusout", function (e) { if (e.relatedTarget && !anchor.contains(e.relatedTarget)) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !pop.hidden) setMenu(false, true);
      if (e.key === "F10") { e.preventDefault(); setMenu(pop.hidden); }
    });
    var current = "system";
    try { current = localStorage.getItem(THEME_KEY) || "system"; } catch (e) { /* ignore */ }
    var swButtons = $$(".style-switcher button", anchor);
    function markTheme(m) { swButtons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-theme") === m ? "true" : "false"); }); }
    markTheme(current);
    swButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        var m = b.getAttribute("data-theme");
        try { localStorage.setItem(THEME_KEY, m); } catch (e) { /* ignore */ }
        applyTheme(m); markTheme(m);
      });
    });
    anchor.querySelector("[data-about]").addEventListener("click", function () {
      setMenu(false); menuBtn.focus(); aboutDialog();
    });
    var offBtn = anchor.querySelector("[data-offline]");
    if (OFFLINE_OK) { offBtn.hidden = false; offBtn.addEventListener("click", function () { setMenu(false); menuBtn.focus(); offlineDialog(); }); }

    /* Phones: the page's main action (its last big suggested button) stays pinned at the bottom, in thumb reach. */
    if (!isHome && main) {
      var rowsWithMain = $$(".button-row", main).filter(function (r) { return r.querySelector(".btn.pill.suggested") && !r.closest(".status-page, dialog, .popover, .dialog"); });
      var shownRows = rowsWithMain.filter(function (r) { return r.getClientRects().length > 0; });
      var lastRow = (shownRows.length ? shownRows : rowsWithMain).slice(-1)[0];
      var mainBtn = lastRow && lastRow.querySelector(".btn.pill.suggested");
      if (mainBtn) {
        /* The same button moves, so its click handler and state go with it. It goes back on wide screens. */
        var bar = h('<div class="action-bar" hidden></div>'), mark = document.createComment(" main action ");
        var narrow = matchMedia("(max-width: 699px)");
        body.appendChild(bar);
        var syncBar = function () {
          var show = narrow.matches && !mainBtn.hidden && !!mark.parentNode && mark.parentNode.getClientRects().length > 0;
          bar.hidden = !show; body.classList.toggle("has-action-bar", show);
        };
        var placeBtn = function () {
          if (narrow.matches) { if (mainBtn.parentNode !== bar) { mainBtn.parentNode.insertBefore(mark, mainBtn); bar.appendChild(mainBtn); } }
          else if (mark.parentNode) { mark.parentNode.insertBefore(mainBtn, mark); mark.parentNode.removeChild(mark); }
          syncBar();
        };
        placeBtn();
        narrow.addEventListener("change", placeBtn);
        var barQueued = false;
        if (window.MutationObserver) new MutationObserver(function () {
          if (barQueued) return; barQueued = true;
          requestAnimationFrame(function () { barQueued = false; syncBar(); });
        }).observe(main, { subtree: true, attributes: true, attributeFilter: ["hidden", "class", "style"] });
        if (mainBtn.parentNode === bar) new MutationObserver(syncBar).observe(mainBtn, { attributes: true, attributeFilter: ["hidden"] });
      }
    }
    /* Phones: the home page gets a bottom bar of its three destinations, as Taara apps do on narrow screens. */
    if (isHome) {
      var tabs = h('<nav class="tab-bar" aria-label="' + esc(window.SITE.name) + '">' +
        '<a href="' + ROOT + 'index.html" aria-current="page">' + icon("home") + '<span>Home</span></a>' +
        '<button type="button" data-groups>' + icon("menu") + '<span>Groups</span></button>' +
        '<button type="button" data-find>' + icon("search") + '<span>Search</span></button></nav>');
      tabs.querySelector("[data-find]").addEventListener("click", function () {
        var f = $("#search"); if (f) { window.scrollTo(0, 0); f.focus(); }
      });
      tabs.querySelector("[data-groups]").addEventListener("click", function () {
        var cats = [{ id: "all", name: "All Tools", icon: "menu" }].concat(window.CATEGORIES || []);
        var d = dialog("Groups", '<nav class="sheet-nav">' + cats.map(function (c) {
          var n = (window.TOOLS || []).filter(function (t) { return c.id === "all" || t.category === c.id; }).length;
          return '<a class="nav-row" href="' + ROOT + "index.html" + (c.id === "all" ? "" : "?category=" + c.id) + '">' + icon(c.icon) + "<span>" + esc(c.name) + '</span><span class="count">' + n + "</span></a>";
        }).join("") + "</nav>", [{ label: "Close" }]);
        d.el.classList.add("as-sheet");
      });
      body.appendChild(tabs);
      body.classList.add("has-tab-bar");
    }

    if (pendingSub !== null) setSubtitle(pendingSub);
    /* A tool's empty start page (its "Add files" panel) also offers the other tools in its group. */
    if (tool && main) {
      $$(".status-page", main).forEach(function (sp) {
        if (!sp.querySelector(".btn.suggested")) return;
        sp.classList.add("drop-card");
        var cat = categoryById(tool.category);
        var others = (window.TOOLS || []).filter(function (x) { return x.category === tool.category && x.id !== tool.id && x.name !== tool.name; }).slice(0, 5);
        if (!cat || !others.length) return;
        var rel = h('<section class="related" aria-label="Other ' + esc(cat.name) + ' tools"><h2 class="heading">Other ' + esc(cat.name) + " tools</h2>" +
          '<div class="related-list">' + others.map(function (x) {
            return '<a class="related-chip" href="' + toolHref(x) + '">' + toolIcon(x, 28) + "<span>" + esc(x.name) + "</span></a>";
          }).join("") + "</div></section>");
        sp.parentNode.insertBefore(rel, sp.nextSibling);
        /* It shows and hides with the start page. */
        var syncRel = function () { rel.hidden = sp.hidden || sp.getClientRects().length === 0; };
        syncRel();
        if (window.MutationObserver) new MutationObserver(syncRel).observe(sp, { attributes: true, attributeFilter: ["hidden", "style", "class"] });
      });
    }

    var footer = h('<footer class="site-footer no-print"></footer>');
    footer.innerHTML = esc(window.SITE.tagline) + ' · A <a href="' + ROOT + 'taara.html">' + esc(window.SITE.developer || "Taara") + '</a> app · <a href="https://github.com/taara-apps" target="_blank" rel="noopener">GitHub</a> · <a href="' + ROOT + 'credits.html">Credits</a>';
    body.appendChild(footer);
    body.appendChild(h('<div class="toast-overlay" role="status" aria-live="polite"></div>'));
  }

  /* Taara apps stay offline. A tool that has to go online opens switched off, says which server it asks
     and what it sends, and connects only after the visitor turns it on. The choice is kept on this device.
     onlineGate({ server, what, onChange(on) }) puts the notice at the top of the page and returns { on() }. */
  function onlineGate(opts) {
    var key = "toolbox:online:" + (document.body.getAttribute("data-tool") || "site");
    var on = false; try { on = localStorage.getItem(key) === "on"; } catch (e) { /* storage off */ }
    var el = h('<div class="online-gate" role="group" aria-label="Going online">' +
      '<span class="online-gate-icon">' + icon("globe") + "</span>" +
      '<span class="row-text"><span class="row-title"></span><span class="row-subtitle"></span></span>' +
      '<span class="switch"><input type="checkbox" aria-label="Let this tool go online"><span></span></span></div>');
    var box = el.querySelector("input");
    function paint() {
      el.querySelector(".row-title").textContent = on ? "Online for this tool" : "Off until you turn it on";
      el.querySelector(".row-subtitle").textContent = "This tool asks " + opts.server + " for " + opts.what + ". Nothing else is sent.";
      box.checked = on; el.classList.toggle("is-on", on);
    }
    box.addEventListener("change", function () {
      on = box.checked; try { localStorage.setItem(key, on ? "on" : "off"); } catch (e) { /* ignore */ }
      paint(); if (opts.onChange) opts.onChange(on);
    });
    paint();
    var host = document.querySelector("main .clamp") || document.querySelector("main");
    if (host) host.insertBefore(el, host.firstChild);
    return { on: function () { return on; }, el: el };
  }

  /* The small line under the header title: a tool's group, or a count on the home page. */
  function setSubtitle(text) {
    var el = $(".headerbar .title-sub");
    if (el) { el.textContent = text || ""; el.hidden = !text; }
    else pendingSub = text;
  }
  var pendingSub = null;

  window.T = {
    ROOT: ROOT, icon: icon, $: $, $$: $$, h: h, esc: esc,
    toolById: toolById, categoryById: categoryById, toolHref: toolHref, toolIcon: toolIcon, toolIconSrc: toolIconSrc,
    toast: toast, copy: copy, copyImage: copyImage, timeZones: timeZones, download: download, textBlob: textBlob,
    loadScript: loadScript, loadModule: loadModule, loadPdfJs: loadPdfJs,
    readText: readText, readDataURL: readDataURL, readArrayBuffer: readArrayBuffer,
    loadImage: loadImage, decodeImage: decodeImage, isHeic: isHeic, canvasBlob: canvasBlob, baseName: baseName, safeName: safeName,
    uniqueNamer: uniqueNamer, zipAndDownload: zipAndDownload, dropzone: dropzone,
    num: num, fmt: fmt, money: money, donut: donut, bars: bars, currencyOptions: currencyOptions, HOME_CUR: HOME_CUR, PAPER: PAPER, LOCALE: LOCALE, REGION: REGION, fmtBytes: fmtBytes,
    parseCSV: parseCSV, toCSV: toCSV, debounce: debounce, onInput: onInput, params: params,
    EMBED: EMBED, store: store, toggleGroup: toggleGroup, setTitle: setTitle, dialog: dialog, onlineGate: onlineGate, setSubtitle: setSubtitle
  };

  /* ---------- Offline use ---------- */
  /* The service worker keeps each page and file you open. "Save All Tools" fetches the rest now. */
  var VER = (scriptSrc && (scriptSrc.match(/[?&]v=([\w.-]+)/) || [])[1]) || "1";
  var OFFLINE_OK = !!(window.caches && navigator.serviceWorker && window.isSecureContext && /^https?:$/.test(location.protocol)) && !EMBED && window.top === window.self;
  if (OFFLINE_OK) {
    window.addEventListener("load", function () { navigator.serviceWorker.register(ROOT + "sw.js?v=" + VER).catch(function () {}); });
  }
  var OFFLINE_CACHE = "peti-files";
  var OFFLINE_EXTRA = ["vendor/pdf-lib.min.js", "vendor/pdf.min.mjs", "vendor/pdf.worker.min.mjs", "vendor/jspdf.umd.min.js", "vendor/jszip.min.js",
    "vendor/qrcode.js", "vendor/JsBarcode.all.min.js", "vendor/jsQR.js", "vendor/js-yaml.min.js", "vendor/marked.umd.js", "vendor/heic2any.min.js", "vendor/gifenc.js",
    "assets/data/eff-large-wordlist.txt", "assets/js/pdfstage.js?v=" + VER, "assets/js/pdfpages.js?v=" + VER, "assets/js/cropper.js?v=" + VER,
    "assets/js/cutout.js?v=" + VER, "assets/js/home.js?v=" + VER, "assets/js/sketch.js?v=" + VER, "assets/brand/peti-lockup.svg", "assets/brand/peti-lockup-on-dark.svg",
    "assets/taara/taara-lockup-on-dark.svg", "assets/taara/raag-icon.svg", "assets/taara/din-icon.svg", "assets/taara/yaad-icon.svg", "assets/taara/panna-icon.svg", "assets/fonts/jetbrains-mono-latin-wght-normal.woff2",
    "assets/fonts/hand/caveat.woff2", "assets/fonts/hand/dancing-script.woff2", "assets/fonts/hand/great-vibes.woff2",
    "assets/taara/taara-mark.svg"].concat(["FoxitDingbats.pfb", "FoxitFixed.pfb", "FoxitFixedBold.pfb", "FoxitFixedBoldItalic.pfb", "FoxitFixedItalic.pfb",
    "FoxitSerif.pfb", "FoxitSerifBold.pfb", "FoxitSerifBoldItalic.pfb", "FoxitSerifItalic.pfb", "FoxitSymbol.pfb", "LiberationSans-Bold.ttf",
    "LiberationSans-BoldItalic.ttf", "LiberationSans-Italic.ttf", "LiberationSans-Regular.ttf"].map(function (f) { return "vendor/standard_fonts/" + f; }));
  var OFFLINE_CUTOUT = ["vendor/ort/ort.wasm.min.js", "vendor/ort/ort-wasm-simd-threaded.mjs", "vendor/ort/ort-wasm-simd-threaded.wasm", "vendor/models/u2netp.onnx"];
  var OFFLINE_OCR = ["vendor/tesseract/tesseract.min.js", "vendor/tesseract/worker.min.js", "vendor/tesseract/core/tesseract-core-simd-lstm.wasm.js", "vendor/tessdata/eng.traineddata.gz"];
  function offlineList(withCutout, withOcr) {
    var pages = (window.TOOLS || []).filter(function (t) { return !t.path; }).map(function (t) { return { url: ROOT + "tools/" + t.id + "/index.html", page: true }; });
    var icons = (window.TOOLS || []).map(function (t) { return { url: toolIconSrc(t) }; });
    return pages.concat(icons, OFFLINE_EXTRA.concat(withCutout ? OFFLINE_CUTOUT : [], withOcr ? OFFLINE_OCR : []).map(function (p) { return { url: ROOT + p }; }));
  }
  function offlineCount() {
    var pages = (window.TOOLS || []).filter(function (t) { return !t.path; });
    return caches.open(OFFLINE_CACHE).then(function (c) {
      return Promise.all(pages.map(function (t) { return c.match(new URL(ROOT + "tools/" + t.id + "/index.html", location.href).href); }));
    }).then(function (hits) { return { saved: hits.filter(Boolean).length, total: pages.length }; });
  }
  function offlineDialog() {
    var saving = false;
    var scrim = dialog("Use Offline",
      '<p>Peti keeps each tool you open, so it works again without a connection. You can also save every tool now. It takes about 7 MB on this device.</p>' +
      '<div class="boxed-list"><div class="row"><span class="row-text"><span class="row-title">Saved tools</span></span><span class="value" data-off-count>…</span></div>' +
      '<label class="row"><span class="row-text"><span class="row-title">Remove Photo Background</span><span class="row-subtitle">Adds about 20 MB</span></span><span class="switch"><input type="checkbox" data-off-cutout checked><span></span></span></label>' +
      '<label class="row"><span class="row-text"><span class="row-title">Image to Text in English</span><span class="row-subtitle">Adds about 7 MB</span></span><span class="switch"><input type="checkbox" data-off-ocr checked><span></span></span></label></div>' +
      '<progress data-off-prog max="100" value="0" hidden style="width:100%;margin-top:12px"></progress>' +
      '<p class="caption dim-label" data-off-note>Your files never leave your device, online or offline.</p>',
      [{ label: "Close" }, { label: "Save All Tools", suggested: true, onClick: function (sc) {
        if (saving) return false; saving = true;
        var btn = sc.querySelectorAll(".button-row .btn")[1], prog = sc.querySelector("[data-off-prog]"), list = offlineList(sc.querySelector("[data-off-cutout]").checked, sc.querySelector("[data-off-ocr]").checked), done = 0, failed = 0;
        btn.disabled = true; btn.textContent = "Saving…"; prog.hidden = false;
        caches.open(OFFLINE_CACHE).then(function (c) {
          var i = 0;
          function worker() {
            if (i >= list.length) return Promise.resolve();
            var item = list[i++], abs = new URL(item.url, location.href).href;
            return fetch(abs, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return c.put(abs, r); }).catch(function () { failed++; })
              .then(function () { done++; prog.value = done / list.length * 100; return worker(); });
          }
          return Promise.all([worker(), worker(), worker(), worker()]);
        }).then(function () {
          return offlineCount().then(function (n) {
            sc.querySelector("[data-off-count]").textContent = n.saved + " of " + n.total;
            sc.querySelector("[data-off-note]").textContent = failed ? failed + " files could not be saved. Check your connection and try again." : "Every tool is saved. Peti now works without a connection in this browser.";
          });
        }).then(function () { prog.hidden = true; btn.textContent = failed ? "Try Again" : "Saved"; btn.disabled = !failed; saving = false; });
        return false;
      } }]);
    offlineCount().then(function (n) { var el = document.querySelector("[data-off-count]"); if (el) el.textContent = n.saved + " of " + n.total; }, function () {});
    return scrim;
  }

  /* A result that changes gives a small pop, so the eye finds it. */
  function watchResults() {
    if (!window.MutationObserver) return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var el = m.target.nodeType === 3 ? m.target.parentNode : m.target;
        if (!el || !el.classList || !(el.classList.contains("value") || el.classList.contains("stat-value"))) return;
        /* Values that change all the time, like a running clock, do not pop. */
        var now = Date.now(), last = el.__changed || 0; el.__changed = now;
        if (now - last < 600) return;
        el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { buildChrome(); watchResults(); });
  else { buildChrome(); watchResults(); }
})();
