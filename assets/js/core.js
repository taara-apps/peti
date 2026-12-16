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

  /* ---------- Symbolic icons (16px grid, drawn for this site) ---------- */
  var ICONS = {
    "go-previous": "M10.7 2.3 5 8l5.7 5.7 1.06-1.06L7.12 8l4.64-4.64z",
    "go-next": "M5.3 2.3 11 8l-5.7 5.7-1.06-1.06L8.88 8 4.24 3.36z",
    "menu": "M2 3h12v1.5H2zm0 4.25h12v1.5H2zm0 4.25h12V13H2z",
    "sidebar-show": "M3 2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 1.5a.5.5 0 0 0-.5.5v8a.5.5 0 0 0 .5.5h2v-9zm3.5 0v9H13a.5.5 0 0 0 .5-.5V4a.5.5 0 0 0-.5-.5z",
    "search": "M6.5 1a5.5 5.5 0 0 1 4.38 8.82l3.65 3.65-1.06 1.06-3.65-3.65A5.5 5.5 0 1 1 6.5 1zm0 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    "copy": "M5 1h8a2 2 0 0 1 2 2v8h-1.5V3a.5.5 0 0 0-.5-.5H5zM3 4h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 1.5a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h7a.5.5 0 0 0 .5-.5V6a.5.5 0 0 0-.5-.5z",
    "download": "M7.25 1h1.5v7.19l2.47-2.47 1.06 1.06L8 11.06 3.72 6.78l1.06-1.06 2.47 2.47zM2 12.5h12V14H2z",
    "trash": "M6 1h4l.5 1H14v1.5H2V2h3.5zM3 5h10l-.8 8.6A1.5 1.5 0 0 1 10.7 15H5.3a1.5 1.5 0 0 1-1.5-1.4zm1.66 1.5.6 7h5.48l.6-7z",
    "add": "M7.25 2h1.5v5.25H14v1.5H8.75V14h-1.5V8.75H2v-1.5h5.25z",
    "close": "M3.47 2.41 8 6.94l4.53-4.53 1.06 1.06L9.06 8l4.53 4.53-1.06 1.06L8 9.06l-4.53 4.53-1.06-1.06L6.94 8 2.41 3.47z",
    "refresh": "M8 1.5a6.5 6.5 0 0 1 5.5 3H11V6h5V1h-1.5v2.2A8 8 0 1 0 16 8h-1.5A6.5 6.5 0 1 1 8 1.5z",
    "swap": "M4.5 1 8 4.5 6.94 5.56 5.25 3.87V11h-1.5V3.87L2.06 5.56 1 4.5zm7 14L8 11.5l1.06-1.06 1.69 1.69V5h1.5v7.13l1.69-1.69L15 11.5z",
    "folder": "M1 3a1 1 0 0 1 1-1h4.5l1.5 1.5h6a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm1.5.5v9h11v-7.5H7.38l-1.5-1.5z",
    "up": "M8 3.5 13.5 9l-1.06 1.06L8 5.62l-4.44 4.44L2.5 9z",
    "down": "M8 12.5 2.5 7l1.06-1.06L8 10.38l4.44-4.44L13.5 7z",
    "play": "M4 2.5v11l9-5.5z",
    "pause": "M4 2.5h3v11H4zm5 0h3v11H9z",
    "check": "M13.5 3.5 6 11 2.5 7.5 1.44 8.56 6 13.12l8.56-8.56z",
    "warning": "M8 1 15.5 14.5H.5zm0 3L3.05 13h9.9zM7.25 6.5h1.5v3.5h-1.5zm0 4.5h1.5v1.25h-1.5z",
    "camera": "M5.5 2h5l1 1.5H14a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1h2.5zM8 5.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 1.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z",
    "mic": "M8 1a2.5 2.5 0 0 1 2.5 2.5v4a2.5 2.5 0 0 1-5 0v-4A2.5 2.5 0 0 1 8 1zm-5 6.5h1.5a3.5 3.5 0 0 0 7 0H13a5 5 0 0 1-4.25 4.94V15h-1.5v-2.56A5 5 0 0 1 3 7.5z",
    "barcode": "M1 2h1.5v12H1zm3 0h1v12H4zm2.5 0h2v12h-2zm3.5 0h1v12h-1zm2.25 0h.75v12h-.75zm1.75 0H15v12h-1z",
    "image": "M2 2h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm.5 1.5v7.4l3-3 2.5 2.5 2-2 3.5 3.5V3.5zM11 5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z",
    "portrait": "M2 1h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm.5 1.5v11h1.63a4 4 0 0 1 7.74 0h1.63v-11zM8 4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z",
    "pdf": "M3 1h6.5L13 4.5V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm.5 1.5v11h8V5.5H8.5v-3zM5 8h6v1.5H5zm0 2.75h6v1.5H5z",
    "pen": "M11.3 1.3a1 1 0 0 1 1.4 0l2 2a1 1 0 0 1 0 1.4L6 13.4l-4.5 1.1L2.6 10zM3.9 10.8l-.4 1.7 1.7-.4 7.6-7.6-1.3-1.3z",
    "text": "M7 2h2l4.5 12h-1.7l-1.2-3.2H5.4L4.2 14H2.5zm-1 7.3h4L8 3.9z",
    "code": "M5.2 3.5 6.3 4.6 2.9 8l3.4 3.4-1.1 1.1L.7 8zm5.6 0L15.3 8l-4.5 4.5-1.1-1.1L13.1 8 9.7 4.6z",
    "calculator": "M3 1h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm.5 1.5v3h9v-3zM4 8h2v1.5H4zm3 0h2v1.5H7zm3 0h2v1.5h-2zm-6 3h2v1.5H4zm3 0h2v1.5H7zm3 0h2v1.5h-2z",
    "money": "M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm0 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM7.25 3.5h1.5v1H10.5V6H7.5a.5.5 0 0 0 0 1h1a2 2 0 0 1 .25 3.98v1.02h-1.5V11H5.5V9.5h3a.5.5 0 0 0 0-1h-1a2 2 0 0 1-.25-3.98z",
    "clock": "M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm0 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM7.25 4h1.5v3.69l2.28 2.28-1.06 1.06L7.25 8.31z",
    "share": "M12 1a2.5 2.5 0 1 1-1.86 4.17L6.42 7.2a2.5 2.5 0 0 1 0 1.6l3.72 2.03a2.5 2.5 0 1 1-.72 1.32L5.7 10.12a2.5 2.5 0 1 1 0-4.24l3.72-2.03A2.5 2.5 0 0 1 12 1z",
    "star": "M8 1l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 11.8 3.8 14l.8-4.7L1.2 6l4.7-.7z",
    "info": "M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm0 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM7.25 7h1.5v5h-1.5zm0-2.5h1.5V6h-1.5z",
    "external": "M3 2h4v1.5H3.5v9h9V9H14v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm6 0h5v5h-1.5V4.56L7.53 9.53 6.47 8.47l4.97-4.97H9z",
    "shapes": "M1.5 1.5h7v7h-7zM3 3v4h4V3zM11.5 7.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 1.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
    "keyboard": "M1.5 3h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM2 4.5v7h12v-7zM3 5.5h1.5V7H3zm2.5 0H7V7H5.5zm2.5 0h1.5V7H8zm2.5 0H12V7h-1.5zM3 8h1.5v1.5H3zm2.5 0h5v1.5h-5zm6 0H13v1.5h-1.5z"
  };
  function icon(name, cls) {
    var d = ICONS[name] || ICONS.info;
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="' + d + '"/></svg>';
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
    var host = h('<dialog class="dialog-scrim" aria-labelledby="dlg-title-' + n + '"><div class="dialog"><h2 class="title-2" id="dlg-title-' + n + '"></h2><div class="dialog-body"></div><div class="button-row center" style="margin-top:18px"></div></div></dialog>');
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
      list([link(A.website || S.url, "Website", "Taara"), link(A.issues, "Report an Issue")]) +
      list([nav("news", "What’s New"), nav("credits", "Credits"), nav("legal", "Legal")]) +
      list([link(A.source, "Source Code", "GitHub"), link(A.support, "Support Taara", "Ko-fi")]);
    var news = (A.news || []).map(function (n) {
      return '<div class="about-news"><p class="about-news-head"><b>' + esc(n.version) + '</b> <span class="dim-label">' + esc(n.date) + "</span></p><ul>" +
        n.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
    var credits =
      '<h3 class="heading">Made by</h3>' + list([link("https://github.com/taara-apps", S.developer || "Taara", "Design and code")]) +
      '<h3 class="heading">Built with</h3>' + list((A.parts || []).map(function (p) { return link(p[2], p[0], p[1]); })) +
      '<p class="caption"><a href="' + ROOT + 'credits.html">All credits</a></p>';
    var legal =
      '<p class="about-legal">' + esc(A.copyright || "") + "</p>" + (A.license ? '<p class="about-legal">' + esc(A.license) + "</p>" : "") + (A.licenseUrl ? list([link(A.licenseUrl, A.licenseName || "Licence", "Read the full licence")]) : "") +
      '<h3 class="heading">Parts from other people</h3>' + list((A.parts || []).map(function (p) { return link(p[2], p[0], p[3]); }));
    var pages = { news: ["What’s New", news], credits: ["Credits", credits], legal: ["Legal", legal] };
    var d = dialog("About " + S.name, '<div class="about-pages"><div class="about-page" data-name="main">' + main + "</div></div>", []);
    var box = d.el.querySelector(".dialog");
    box.classList.add("about-dialog");
    var head = h('<div class="about-bar"><button class="btn flat circular about-back" type="button" aria-label="Back" hidden>' + icon("go-previous") + '</button><span class="about-title"></span><button class="btn flat circular about-close" type="button" aria-label="Close">' + icon("close") + "</button></div>");
    box.insertBefore(head, box.firstChild);
    var holder = box.querySelector(".about-pages"), mainPage = holder.firstChild;
    head.querySelector(".about-close").addEventListener("click", d.close);
    function show(name) {
      var old = holder.querySelector(".about-page.sub");
      if (old) holder.removeChild(old);
      var back = head.querySelector(".about-back"), title = head.querySelector(".about-title");
      if (!name) { mainPage.hidden = false; back.hidden = true; title.textContent = ""; box.scrollTop = 0; var r = mainPage.querySelector('[data-page="' + show.last + '"]'); (r || head.querySelector(".about-close")).focus(); return; }
      show.last = name;
      /* Keep the window the same size on every page. */
      if (!box.style.height) box.style.height = box.offsetHeight + "px";
      var pg = h('<div class="about-page sub"></div>');
      pg.innerHTML = pages[name][1];
      mainPage.hidden = true; holder.appendChild(pg);
      back.hidden = false; title.textContent = pages[name][0]; box.scrollTop = 0; back.focus();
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
        '<h1 class="title"><span class="title-text"></span></h1>' +
        '<div class="end"></div>' +
      "</header>"
    );
    header.querySelector(".title-text").textContent = title;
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
            '<button class="sw-system" data-theme="system" title="Follow System Style" aria-label="Follow System Style"></button>' +
            '<button class="sw-light" data-theme="light" title="Light Style" aria-label="Light Style"></button>' +
            '<button class="sw-dark" data-theme="dark" title="Dark Style" aria-label="Dark Style"></button>' +
          "</div><hr>" +
          '<a class="menu-item" data-home-link>All Tools</a>' +
          '<a class="menu-item" href="' + ROOT + 'tools/widget-maker/index.html">Website Widgets</a>' +
          '<a class="menu-item" href="' + ROOT + 'taara.html">More from Taara</a>' +
          '<button class="menu-item" data-offline hidden>Use Offline…</button>' +
          '<button class="menu-item" data-about>About ' + esc(window.SITE.name) + "</button>" +
        "</div>" +
      "</div>"
    );
    anchor.querySelector("[data-home-link]").href = ROOT + "index.html";
    end.appendChild(anchor);
    body.insertBefore(header, body.firstChild);
    var main = document.querySelector("main");
    /* Pages marked data-sidebar, such as Website Widgets, keep the home page's sidebar on wide screens. */
    if (main && body.hasAttribute("data-sidebar")) {
      var cats = [{ id: "all", name: "All Tools", icon: "menu" }].concat(window.CATEGORIES || []);
      var side = h('<aside class="sidebar" aria-label="Categories">' +
        '<a class="sidebar-brand" href="' + ROOT + 'index.html"><img src="' + ROOT + 'assets/icon.svg" width="28" height="28" alt=""><span>' + esc(window.SITE.name) + "</span></a>" +
        '<div class="sidebar-label">Tools</div><nav>' + cats.map(function (c) {
          var n = (window.TOOLS || []).filter(function (t) { return c.id === "all" || t.category === c.id; }).length;
          return '<a class="nav-row" href="' + ROOT + "index.html" + (c.id === "all" ? "" : "?category=" + c.id) + '">' + icon(c.icon) + "<span>" + esc(c.name) + '</span><span class="count">' + n + "</span></a>";
        }).join("") + "</nav>" +
        '<div class="sidebar-label">More</div>' +
        '<a class="nav-row" href="' + ROOT + 'tools/widget-maker/index.html"' + (toolId === "widget-maker" ? ' aria-current="page"' : "") + '><svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M2 2h5v5H2zm7 0h5v5H9zM2 9h5v5H2zm7 0h5v5H9z"/></svg><span>Website Widgets</span></a>' +
        '<a class="nav-row" href="' + ROOT + 'credits.html"><svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm-.75 6v5h1.5V7zM8 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg><span>Credits</span></a>' +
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

    var footer = h('<footer class="site-footer no-print"></footer>');
    footer.innerHTML = esc(window.SITE.tagline) + ' · A <a href="' + ROOT + 'taara.html">' + esc(window.SITE.developer || "Taara") + '</a> app · <a href="https://github.com/taara-apps" target="_blank" rel="noopener">GitHub</a> · <a href="' + ROOT + 'credits.html">Credits</a>';
    body.appendChild(footer);
    body.appendChild(h('<div class="toast-overlay" role="status" aria-live="polite"></div>'));
  }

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
    EMBED: EMBED, store: store, toggleGroup: toggleGroup, setTitle: setTitle, dialog: dialog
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
