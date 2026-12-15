/* Finds the main subject of a photo on this device, with the U²-Net small model (u2netp)
   run by ONNX Runtime Web. Nothing is uploaded: the model and the runtime are files of this site. */
(function () {
  var SIZE = 320, MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];

  /* RGBA pixels of a SIZE x SIZE picture to the model's input: channels first, scaled like the model's training. */
  function prep(px) {
    var n = SIZE * SIZE, out = new Float32Array(3 * n), max = 1, i, c;
    for (i = 0; i < n; i++) for (c = 0; c < 3; c++) if (px[i * 4 + c] > max) max = px[i * 4 + c];
    for (i = 0; i < n; i++) for (c = 0; c < 3; c++) out[c * n + i] = (px[i * 4 + c] / max - MEAN[c]) / STD[c];
    return out;
  }
  /* The model's guess for each pixel, stretched to 0 to 255. */
  function toMask(pred) {
    var n = SIZE * SIZE, lo = Infinity, hi = -Infinity, i, out = new Uint8ClampedArray(n);
    for (i = 0; i < n; i++) { if (pred[i] < lo) lo = pred[i]; if (pred[i] > hi) hi = pred[i]; }
    var k = hi > lo ? 255 / (hi - lo) : 0;
    for (i = 0; i < n; i++) out[i] = (pred[i] - lo) * k;
    return out;
  }
  /* Bends the edge of the mask. shift: -1 keeps more, +1 cuts tighter. sharp: harder edges. */
  function curve(a, shift, sharp) {
    var mid = 128 + shift * 90, width = sharp ? 24 : 110, v = (a - (mid - width / 2)) / width * 255;
    return v < 0 ? 0 : v > 255 ? 255 : v;
  }

  var session = null;
  function load() {
    if (!session) {
      session = T.loadScript("vendor/ort/ort.wasm.min.js").then(function () {
        var ort = window.ort;
        ort.env.wasm.wasmPaths = new URL(T.ROOT + "vendor/ort/", location.href).href;
        ort.env.wasm.numThreads = 1;
        return ort.InferenceSession.create(new URL(T.ROOT + "vendor/models/u2netp.onnx", location.href).href, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
      });
      session.catch(function () { session = null; });
    }
    return session;
  }
  /* Returns the mask of a picture (an image or canvas), SIZE x SIZE, as 0 to 255. */
  function maskOf(src) {
    return load().then(function (s) {
      var c = document.createElement("canvas"); c.width = c.height = SIZE;
      var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, SIZE, SIZE);
      var input = new window.ort.Tensor("float32", prep(x.getImageData(0, 0, SIZE, SIZE).data), [1, 3, SIZE, SIZE]), feeds = {};
      feeds[s.inputNames[0]] = input;
      return s.run(feeds).then(function (out) { return toMask(out[s.outputNames[0]].data); });
    });
  }
  window.Cutout = { SIZE: SIZE, prep: prep, toMask: toMask, curve: curve, load: load, maskOf: maskOf };
})();
