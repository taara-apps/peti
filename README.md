# Peti

![Peti](assets/brand/peti-banner.png)

Peti (पेटी, a box or chest) is a set of small tools that run in the browser. It is a Taara app.

Files, photos and text stay on the visitor's device.
The site is plain HTML, CSS and JavaScript, so it works on GitHub Pages with no build step.

**Live website:** https://taara-apps.github.io/peti/

## Preview on your computer

Open a terminal in this folder and run one of these, then open http://localhost:8000

```
python3 -m http.server 8000
```

```
npx serve .
```

Opening `index.html` by double-click works for the home page, but the links between tools need a small web server like the ones above.

## Publish on GitHub Pages

1. Make a new repository on GitHub, for example `peti`.
2. Upload every file in this folder, including the hidden `.nojekyll` file.
3. In the repository, open **Settings > Pages**.
4. Under **Build and deployment**, pick **Deploy from a branch**, then the `main` branch and the `/ (root)` folder.
5. Wait a minute. The site shows at `https://<your-user-name>.github.io/peti/`.

All links are relative, so the site works in any repository name.

## Add a new tool

1. Copy `tools/_template` and rename the copy, for example `tools/reverse-text`.
2. In the copy's `index.html`, set `data-tool="reverse-text"` and write the tool.
3. Add one line to `assets/js/registry.js`:

```js
{ id: "reverse-text", name: "Reverse Text", category: "text", summary: "Turn text back to front.", keywords: "mirror backwards" },
```

The home page, search, header and back button pick it up from that line.
A tool that is a preset of another page can use `path`, for example `path: "image-converter/?to=png&from=jpg"`.

Style rules: Header Capitalisation for titles and buttons, sentence case for everything else.
Use the parts in `assets/css/style.css`: `.group`, `.boxed-list`, `.row`, `.toggle-group`, `.btn.pill.suggested`, `.status-page`, toasts with `T.toast()`.

Layout follows Taara UI:

- On wide screens every tool page shows the group sidebar, with the tool's group marked. Add `data-no-sidebar` to the `<body>` of a tool that needs the whole width, such as Whiteboard.
- On phones the page's last big suggested button (`.btn.pill.suggested` in a `.button-row`) moves into a bar at the bottom of the screen.
- A tool that has to go online calls `T.onlineGate({ server, what, onChange })` and fetches only while `gate.on()` is true. It opens switched off and says which server it asks.

## Website widgets

`tools/widget-maker` makes an iframe code for any tool. Every tool page works as a widget when its address ends with `?embed=1`.
Add `&theme=light` or `&theme=dark` to fix the style.

## Default settings

- Barcode: Code 128, bar width 2, height 80, margin 10, text size 18, black on white, PNG at 3× size.
- Bulk barcodes: ZIP of PNG files, or a PDF on Letter paper with 3 columns.
- QR code: error correction Medium, 512 px, quiet zone 4, black on white.

## Not built yet

- Income Tax Calculator (tax rules change every year, so it needs careful checking)
- Open Graph Preview (needs a server to read other sites)

## Folder map

- `index.html` home page
- `tools/<id>/index.html` one folder for each tool
- `assets/js/registry.js` the list of tools
- `assets/js/core.js` header, menu, style switcher, toasts, dialogs and helpers (`window.T`)
- `assets/css/style.css` the look
- `vendor/` open source libraries, see `credits.html`

## Brand

- `assets/brand/io.github.taara_apps.Peti.svg`: app icon (128 px, Taara gold star).
- `assets/brand/io.github.taara_apps.Peti-symbolic.svg`: one-colour symbolic icon.
- `assets/brand/peti-wordmark.svg` and `-on-dark.svg`: the name in the Taara letter style.
- `assets/brand/peti-lockup.svg` and `-on-dark.svg`: icon and name together.
- `assets/brand/peti-banner.png` and `-dark.png`: 1280 × 640 banner.
- `assets/icon.svg`: favicon (same as the app icon).

To rename the site, change `SITE.name` in `assets/js/registry.js` and the suffix in the page titles. The wordmark must be drawn again.

## Licence

Peti is free software under the GNU General Public License, version 3 or any later version. See [LICENSE](LICENSE).
