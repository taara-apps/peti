/* The list of tools. The home page, search and every tool's header read from here.
   To add a tool: copy tools/_template, then add one entry below.
   Fields: id (folder name), name (Header Capitalisation), summary (sentence case),
   category (one of CATEGORIES), path (optional, for a tool that shares another tool's page),
   keywords (optional, extra search words). */

window.SITE = {
  name: "Peti",                                  // पेटी, a box or chest
  summary: "Small tools, right in your browser",
  tagline: "Small tools that run in your browser. Your files stay on your device.",
  developer: "Taara",
  version: "1.2",
  about: {
    "website": "https://taara-apps.github.io/",
    "issues": "https://github.com/taara-apps/peti/issues",
    "source": "https://github.com/taara-apps/peti",
    "support": "https://ko-fi.com/taaraapps",
    "copyright": "© 2026 Taara",
    "license": "This app comes with absolutely no warranty. You can share it and change it under the GNU General Public License, version 3 or any later version.",
    "licenseName": "GNU General Public License, version 3 or later",
    "licenseUrl": "https://www.gnu.org/licenses/gpl-3.0.html",
    "news": [
      {
        "version": "1.2",
        "date": "December 16, 2026",
        "items": [
          "Whiteboard: sketch on an endless board with shapes, arrows that stay joined, sticky notes, pictures and a laser pointer.",
          "Flowchart Maker and Mind Map: type steps or an outline, and get a tidy chart to download or keep editing on the whiteboard.",
          "Annotate Image: mark up a picture with arrows, boxes, text and numbers, and pixelate private parts.",
          "Screenshot Mockup: phone frames, a clearer browser bar, and the same marking tools.",
          "Bulk barcodes start with thinner bars, so more fit on a page."
        ]
      },
      {
        "version": "1.1",
        "date": "December 15, 2026",
        "items": [
          "Sign PDF: put your signature, initials or the date on a PDF.",
          "Redact PDF: black out private text so it is gone for good.",
          "Remove Photo Background: cut out a person or thing, all on your device.",
          "Compress PDF can aim for a size, such as 1 MB.",
          "Peti works offline. Use Offline in the main menu saves every tool.",
          "Sales Tax Calculator takes more than one tax, such as GST and PST."
        ]
      },
      {
        "version": "1.0",
        "date": "December 15, 2026",
        "items": [
          "Bulk barcodes show at almost full size. Tap one to see it larger for scanning.",
          "Barcode PDF sheets hold every code, over as many pages as they need.",
          "A new About window.",
          "Spacing and layout fixes on many tools."
        ]
      },
      {
        "version": "0.9",
        "date": "December 13, 2026",
        "items": [
          "First release, with more than 100 tools and a widget maker.",
          "Tool icons in the Taara style.",
          "Four invoice styles to choose from."
        ]
      }
    ],
    "parts": [
      [
        "JsBarcode",
        "Barcodes",
        "https://github.com/lindell/JsBarcode",
        "MIT licence"
      ],
      [
        "qrcode-generator",
        "QR codes",
        "https://github.com/kazuhikoarase/qrcode-generator",
        "MIT licence"
      ],
      [
        "jsQR",
        "QR scanning",
        "https://github.com/cozmo/jsQR",
        "Apache 2.0 licence"
      ],
      [
        "JSZip",
        "ZIP files",
        "https://github.com/Stuk/jszip",
        "MIT licence (or GPLv3)"
      ],
      [
        "gifenc",
        "Animated GIFs in Video to GIF",
        "https://github.com/mattdesl/gifenc",
        "MIT licence"
      ],
      [
        "js-yaml",
        "Reads and writes YAML",
        "https://github.com/nodeca/js-yaml",
        "MIT licence"
      ],
      [
        "jsPDF",
        "Making PDFs",
        "https://github.com/parallax/jsPDF",
        "MIT licence"
      ],
      [
        "pdf-lib",
        "Merging and splitting PDFs",
        "https://github.com/Hopding/pdf-lib",
        "MIT licence"
      ],
      [
        "PDF.js",
        "Reading PDFs",
        "https://github.com/mozilla/pdf.js",
        "Apache 2.0 licence"
      ],
      [
        "marked",
        "Markdown",
        "https://github.com/markedjs/marked",
        "MIT licence"
      ],
      [
        "heic2any",
        "iPhone HEIC photos",
        "https://github.com/alexcorvi/heic2any",
        "MIT licence"
      ],
      [
        "ONNX Runtime Web",
        "Runs the model in Remove Photo Background",
        "https://github.com/microsoft/onnxruntime",
        "MIT licence"
      ],
      [
        "U²-Net (u2netp)",
        "The model that finds the subject in Remove Photo Background",
        "https://github.com/xuebinqin/U-2-Net",
        "Apache 2.0 licence"
      ],
      [
        "Tesseract.js",
        "Image to text, loaded when you use it",
        "https://github.com/naptha/tesseract.js",
        "Apache 2.0 licence"
      ],
      [
        "Inter",
        "Font",
        "https://rsms.me/inter/",
        "SIL Open Font Licence"
      ],
      [
        "JetBrains Mono",
        "Font",
        "https://github.com/JetBrains/JetBrainsMono",
        "SIL Open Font Licence"
      ],
      [
        "Caveat",
        "Handwriting font for Signature Pad",
        "https://github.com/googlefonts/caveat",
        "SIL Open Font Licence"
      ],
      [
        "Dancing Script",
        "Handwriting font for Signature Pad",
        "https://github.com/googlefonts/DancingScript",
        "SIL Open Font Licence"
      ],
      [
        "Great Vibes",
        "Handwriting font for Signature Pad",
        "https://github.com/googlefonts/great-vibes",
        "SIL Open Font Licence"
      ]
    ]
  },
  url: "https://taara-apps.github.io/peti/",      // where the site is published; widget code points here
};

window.CATEGORIES = [
  { id: "codes", name: "Barcodes and QR", icon: "barcode", color: "#3584e4", color2: "#1a5fb4", blurb: "Barcodes and QR codes to print or share" },
  { id: "images", name: "Images", icon: "image", color: "#9141ac", color2: "#613583", blurb: "Change the format or size of a picture" },
  { id: "photos", name: "Photo Effects", icon: "portrait", color: "#d56199", color2: "#a33e72", blurb: "Change how a photo looks" },
  { id: "pdf", name: "PDF", icon: "pdf", color: "#e62d42", color2: "#a51d2d", blurb: "Work with the pages of a PDF" },
  { id: "documents", name: "Documents", icon: "pen", color: "#986a44", color2: "#63452c", blurb: "Make invoices and sign papers" },
  { id: "draw", name: "Drawing", icon: "shapes", color: "#1f9b79", color2: "#146b53", blurb: "Sketch, make diagrams and mark up pictures" },
  { id: "text", name: "Text", icon: "text", color: "#3a944a", color2: "#26693a", blurb: "Count words and change text" },
  { id: "developer", name: "Developer", icon: "code", color: "#6f8396", color2: "#3d4b57", blurb: "Formatters and converters for code and data" },
  { id: "calculators", name: "Calculators", icon: "calculator", color: "#2190a4", color2: "#16697a", blurb: "Quick answers to everyday sums" },
  { id: "money", name: "Money", icon: "money", color: "#c88800", color2: "#8a5c00", blurb: "Plan loans and savings" },
  { id: "time", name: "Time and Date", icon: "clock", color: "#ed5b00", color2: "#b03f00", blurb: "Dates, time zones and timers" },
  { id: "devices", name: "Device Tests", icon: "keyboard", color: "#77767b", color2: "#3d3846", blurb: "Check your keyboard, camera, mic, speakers and screen" },
  { id: "media", name: "Audio and Video", icon: "play", color: "#1c71d8", color2: "#163e72", blurb: "Record, trim and convert sound and video" },
  { id: "social", name: "Social Media", icon: "share", color: "#5a62c8", color2: "#3c3f9a", blurb: "Images and links for social posts" },
  { id: "fun", name: "Fun", icon: "star", color: "#e01b24", color2: "#b62180", blurb: "Little games and tests" },
];

/* Tools shown large at the top of the home page. */
window.FEATURED = [
  { id: "barcode-generator", line: "Labels for your stock", facts: ["14 formats", "Bulk from a list or CSV"], more: { label: "Bulk", query: "?mode=bulk" } },
  { id: "qr-code-generator", line: "Links, Wi-Fi and contacts", facts: ["Bulk from a list", "Your own colours", "Saves as PNG or SVG", "Wi-Fi codes"], more: { label: "Bulk", query: "?mode=bulk" } },
  { id: "invoice-generator", line: "Bills with tax and discounts", facts: ["Any currency", "Saves as a PDF"] },
  { id: "image-converter", line: "Pictures in the format you need", facts: ["Opens iPhone HEIC photos"] },
];

window.TOOLS = [
  // Barcodes and QR
  { id: "barcode-generator", name: "Barcode Generator", category: "codes", summary: "Make barcodes one at a time or in bulk, and download them as images, a ZIP or a PDF sheet.", keywords: "code128 ean upc code39 itf bulk labels" },
  { id: "qr-code-generator", name: "QR Code Generator", category: "codes", summary: "Make QR codes for links, text, Wi-Fi and contacts, one at a time or in bulk.", keywords: "qr wifi vcard bulk" },
  { id: "qr-code-scanner", name: "QR Code Scanner", category: "codes", summary: "Read a QR code with your camera or from a picture, and see Wi-Fi, contact and event details laid out.", keywords: "scan read camera decode" },

  // Images
  { id: "image-converter", name: "Image Converter", category: "images", summary: "Convert pictures between JPG, PNG and WebP, and see each new file size first.", keywords: "convert format bulk resize compress" },
  { id: "resize-image", name: "Resize Image", category: "images", path: "image-converter/?mode=resize", summary: "Make pictures smaller or larger by pixels or percent, and see the new size as you go.", keywords: "scale shrink dimensions pixels width height bulk" },
  { id: "compress-image", name: "Compress Image", category: "images", path: "image-converter/?mode=compress", summary: "Shrink photos to a smaller file, or under a size such as 200 KB.", keywords: "reduce kb file size smaller optimize" },
  { id: "rotate-flip", name: "Rotate and Flip", category: "images", summary: "Turn or mirror pictures, and straighten a tilted horizon.", keywords: "rotate flip mirror straighten turn" },
  { id: "watermark-image", name: "Add Watermark", category: "images", summary: "Put your name or logo on photos before you share them.", keywords: "copyright logo stamp mark protect" },
  { id: "image-color-picker", name: "Colour Picker", category: "images", summary: "Tap a picture to read a colour, and see its main colours.", keywords: "color colour eyedropper hex rgb palette picker" },
  { id: "png-to-jpg", name: "PNG to JPG", category: "images", path: "image-converter/?to=jpeg&from=png", summary: "Turn PNG pictures into smaller JPG files.", keywords: "convert" },
  { id: "jpg-to-png", name: "JPG to PNG", category: "images", path: "image-converter/?to=png&from=jpg", summary: "Turn JPG pictures into PNG files.", keywords: "convert" },
  { id: "webp-to-jpg", name: "WebP to JPG", category: "images", path: "image-converter/?to=jpeg&from=webp", summary: "Turn WebP pictures into JPG files that open everywhere.", keywords: "convert" },
  { id: "svg-to-png", name: "SVG to PNG", category: "images", path: "image-converter/?to=png&from=svg", summary: "Turn SVG drawings into PNG pictures at the size you choose.", keywords: "convert vector" },
  { id: "heic-to-jpg", name: "HEIC to JPG", category: "images", path: "image-converter/?to=jpeg&from=heic", summary: "Turn iPhone HEIC photos into JPG files.", keywords: "iphone apple heif convert" },
  { id: "crop-image", name: "Crop Image", category: "images", summary: "Crop a picture freely or to a set shape such as square or 16:9.", keywords: "cut trim aspect ratio" },
  { id: "compare-images", name: "Compare Images", category: "images", summary: "Compare two pictures with a slider, or join them side by side.", keywords: "before after merge combine" },
  { id: "meme-generator", name: "Meme Generator", category: "images", summary: "Add top and bottom text to your own picture.", keywords: "caption funny" },
  { id: "screenshot-mockup", name: "Screenshot Mockup", category: "images", summary: "Put a screenshot in a browser or phone frame on a colour background, and mark it up with arrows, boxes and text.", keywords: "frame browser mac device phone annotate arrow markup highlight" },
  { id: "remove-background", name: "Remove Photo Background", category: "images", summary: "Cut the person or thing out of a photo, and put it on a clear, white or coloured background.", keywords: "cutout cut out transparent png background eraser product photo portrait" },
  { id: "remove-metadata", name: "Remove Photo Metadata", category: "images", summary: "Remove location, camera and other hidden details from photos and PDFs.", keywords: "exif gps privacy strip" },
  { id: "image-to-text", name: "Image to Text", category: "images", summary: "Read the text in a picture (OCR) and copy it.", keywords: "ocr scan extract" },
  { id: "text-to-image", name: "Text to Image", category: "images", summary: "Turn long text into a clear, compact picture.", keywords: "render picture share long text" },
  { id: "favicon-generator", name: "Favicon Generator", category: "images", summary: "Make a website icon from letters, an emoji or a picture, with favicon.ico, phone icons and the code to add.", keywords: "favicon ico icon apple touch manifest website" },

  // Photo sizes
  { id: "photo-filters", name: "Photo Filters", category: "photos", summary: "Give a photo a new look with ready styles, or set brightness, colour, fade and vignette yourself.", keywords: "effect edit preset vintage mono black white sepia warm vivid" },
  { id: "photo-frame", name: "Frames and Borders", category: "photos", summary: "Add a border, an instant-photo frame or a soft shadow, with round corners if you like.", keywords: "border polaroid frame padding round corners shadow" },
  { id: "photo-collage", name: "Photo Collage", category: "photos", summary: "Put 2 to 9 photos together in one picture, sized for a post, a story or a wallpaper.", keywords: "grid combine join layout instagram story" },
  { id: "blur-pixelate", name: "Blur or Hide Parts", category: "photos", summary: "Hide a face, a number plate or a private detail in a photo before you share it.", keywords: "censor redact privacy hide face plate mosaic" },
  { id: "round-profile-picture", name: "Round Profile Picture", category: "photos", summary: "Cut a photo into a circle with an optional coloured ring, ready for a profile or avatar.", keywords: "avatar circle dp display picture ring" },

  // PDF
  { id: "whiteboard", name: "Whiteboard", category: "draw", summary: "Sketch ideas and diagrams on an endless board, with shapes, arrows, notes and pictures.", keywords: "draw sketch diagram canvas board shapes arrows sticky notes brainstorm paint" },
  { id: "annotate-image", name: "Annotate Image", category: "draw", summary: "Mark up a picture with arrows, boxes, text, numbers and a highlighter, and hide private parts.", keywords: "markup arrow highlight screenshot note label blur pixelate draw on image" },
  { id: "flowchart-maker", name: "Flowchart Maker", category: "draw", summary: "Type the steps and links, and get a tidy flowchart to download or keep editing.", keywords: "diagram flow chart process text to diagram graph boxes arrows" },
  { id: "mind-map", name: "Mind Map", category: "draw", summary: "Type an outline and see it as a mind map, ready to download or keep editing.", keywords: "brainstorm outline tree ideas map branches" },
  { id: "merge-pdf", name: "Merge PDF", category: "pdf", summary: "Join several PDF files into one, in the order you choose.", keywords: "combine join" },
  { id: "split-pdf", name: "Split PDF", category: "pdf", summary: "Take pages out of a PDF, or split every page into its own file.", keywords: "extract pages range" },
  { id: "organize-pdf", name: "Organize PDF", category: "pdf", summary: "Move, turn and remove pages, or add blank ones, and see every page as you work.", keywords: "rearrange reorder rotate delete pages sort insert" },
  { id: "add-page-numbers", name: "Add Page Numbers", category: "pdf", summary: "Number the pages of a PDF, with a preview of each page.", keywords: "paginate footer numbering bates" },
  { id: "sign-pdf", name: "Sign PDF", category: "pdf", summary: "Put your signature, initials or the date on a PDF, then move and size them on the page.", keywords: "sign signature initials date fill esign" },
  { id: "redact-pdf", name: "Redact PDF", category: "pdf", summary: "Black out names, numbers and other private text so it is gone for good, not just covered.", keywords: "redaction black out hide censor private remove text" },
  { id: "pdf-watermark", name: "Watermark PDF", category: "pdf", path: "add-page-numbers/?mode=watermark", summary: "Write DRAFT, CONFIDENTIAL or your own words across the pages.", keywords: "stamp draft confidential mark text" },
  { id: "compress-pdf", name: "Compress PDF", category: "pdf", summary: "Make a PDF smaller by saving its pages as lighter pictures.", keywords: "reduce size shrink" },
  { id: "images-to-pdf", name: "Images to PDF", category: "pdf", summary: "Put JPG and PNG pictures into one PDF.", keywords: "jpg to pdf convert scan" },
  { id: "pdf-to-images", name: "PDF to Images", category: "pdf", summary: "Save each PDF page as a JPG or PNG picture.", keywords: "pdf to jpg png convert" },

  // Documents
  { id: "invoice-generator", name: "Invoice Generator", category: "documents", summary: "Make an invoice, quote or receipt with a live page preview, tax and discounts, and save it as a PDF.", keywords: "bill receipt quote estimate tax hst vat gst" },
  { id: "csv-to-vcf", name: "CSV to Contacts", category: "documents", summary: "Turn a spreadsheet of contacts into a VCF file your phone can import, or a VCF file back into a spreadsheet.", keywords: "vcf vcard phone import export google outlook" },
  { id: "signature-pad", name: "Signature Pad", category: "documents", summary: "Draw or type a signature and save it as a PNG or SVG with a clear background.", keywords: "sign draw type handwriting" },
  { id: "signature-cleaner", name: "Signature Cleaner", category: "documents", summary: "Remove the paper and shadows from a photo of your signature so only the ink is left.", keywords: "transparent background crop scan" },

  // Text
  { id: "word-counter", name: "Word Counter", category: "text", summary: "Count words and characters, check the length limit for a post or title, and see the words you use most.", keywords: "characters letters count limit reading time readability density" },
  { id: "text-case-converter", name: "Text Case Converter", category: "text", summary: "Change text to UPPERCASE, lowercase, Title Case, camelCase and more.", keywords: "upper lower snake kebab" },
  { id: "diff-checker", name: "Diff Checker", category: "text", summary: "Compare two texts and see which lines were added, removed or changed.", keywords: "compare difference" },
  { id: "line-tools", name: "Line Tools", category: "text", summary: "Sort lines, remove repeats and empty lines, add numbers, or join lines.", keywords: "sort dedupe duplicate unique trim list shuffle" },
  { id: "find-replace", name: "Find and Replace", category: "text", summary: "Change words across a text, with a preview of every change.", keywords: "search substitute swap words" },
  { id: "lorem-ipsum", name: "Lorem Ipsum", category: "text", summary: "Make filler text in paragraphs, sentences, words or list items.", keywords: "placeholder dummy filler text generator" },
  { id: "text-to-speech", name: "Text to Speech", category: "text", summary: "Hear any text read out loud, with the voices on your device.", keywords: "read aloud tts voice speak" },
  { id: "speech-to-text", name: "Speech to Text", category: "text", summary: "Speak and see your words typed out, with spoken punctuation and a live sound meter.", keywords: "dictation voice transcribe" },
  { id: "whatsapp-link", name: "WhatsApp Link", category: "text", summary: "Make a link and QR code that open a WhatsApp chat with any number, with your message ready to send.", keywords: "message chat phone" },
  { id: "resume-keyword-checker", name: "Resume Keyword Checker", category: "text", summary: "Compare your resume with a job posting, see the missing words marked, and check the basics recruiters look for.", keywords: "ats cv job match application" },
  { id: "markdown-styler", name: "Markdown Styler", category: "text", summary: "Write Markdown with a formatting bar, pick a style and paper size, and save it as a PDF or web page.", keywords: "md format print pdf document" },
  { id: "notepad", name: "Notepad", category: "text", summary: "Write notes that save on this device as you type, then download them.", keywords: "notes memo scratch pad autosave write" },

  // Developer
  { id: "json-formatter", name: "JSON Formatter", category: "developer", summary: "Format, check and minify JSON.", keywords: "pretty validate lint" },
  { id: "base64", name: "Base64 Encoder", category: "developer", summary: "Encode and decode Base64 text and files.", keywords: "decode data url" },
  { id: "csv-to-json", name: "CSV to JSON", category: "developer", summary: "Turn CSV rows into JSON, or JSON back into CSV.", keywords: "convert table" },
  { id: "xml-to-json", name: "XML to JSON", category: "developer", summary: "Turn XML into JSON.", keywords: "convert" },
  { id: "csv-viewer", name: "CSV Viewer", category: "developer", summary: "Open a CSV file as a table you can search and sort.", keywords: "table spreadsheet" },
  { id: "markdown-to-html", name: "Markdown to HTML", category: "developer", summary: "Turn Markdown into HTML with a live preview.", keywords: "md convert" },
  { id: "html-preview", name: "HTML Preview", category: "developer", summary: "Write HTML, CSS and JavaScript and see the result live.", keywords: "playground sandbox" },
  { id: "css-gradient", name: "CSS Gradient", category: "developer", summary: "Build a CSS gradient and copy the code.", keywords: "background colour linear radial" },
  { id: "url-encoder", name: "URL Encoder", category: "developer", summary: "Encode and decode text for links, and see each part of a link.", keywords: "percent encode decode query string uri" },
  { id: "uuid-generator", name: "UUID Generator", category: "developer", summary: "Make UUID v4, v7 or short IDs in bulk, and check any UUID.", keywords: "guid unique id nanoid" },
  { id: "hash-generator", name: "Hash Generator", category: "developer", summary: "Get the MD5, SHA-1, SHA-256 and SHA-512 of text or a file.", keywords: "checksum hmac sha256 md5 verify download" },
  { id: "color-converter", name: "Colour Converter", category: "developer", summary: "Turn a colour into HEX, RGB, HSL, CMYK and more, and check text contrast.", keywords: "color hex rgb hsl oklch contrast wcag" },
  { id: "timestamp-converter", name: "Unix Timestamp", category: "developer", summary: "Turn a Unix timestamp into a date, and a date into a timestamp.", keywords: "epoch time date convert" },
  { id: "regex-tester", name: "Regex Tester", category: "developer", summary: "Write a regular expression and see every match light up.", keywords: "regular expression pattern match replace" },
  { id: "jwt-decoder", name: "JWT Decoder", category: "developer", summary: "Read the header and payload of a JSON Web Token and see when it expires.", keywords: "json web token decode bearer auth" },
  { id: "password-generator", name: "Password Generator", category: "developer", summary: "Make strong random passwords and passphrases.", keywords: "random secure" },
  { id: "widget-maker", name: "Website Widgets", category: "developer", summary: "Put a calculator or other tool from this site on your own website.", keywords: "embed iframe widget blog" },
  { id: "my-ip", name: "What Is My IP", category: "developer", summary: "See your public IP address.", keywords: "ipv4 ipv6 address network" },
  { id: "number-base-converter", name: "Number Base Converter", category: "developer", summary: "Change numbers between decimal, binary, octal, hex and any base up to 36.", keywords: "binary hex hexadecimal octal decimal bits radix" },
  { id: "cron-explainer", name: "Cron Explainer", category: "developer", summary: "Read a cron schedule in plain words and see when it runs next.", keywords: "crontab schedule cron job expression" },
  { id: "yaml-json", name: "YAML to JSON", category: "developer", summary: "Turn YAML into JSON or JSON into YAML as you type, with the line of any mistake.", keywords: "yaml yml json convert config kubernetes" },

  // Calculators
  { id: "calculator", name: "Calculator", category: "calculators", summary: "A plain or scientific calculator that shows the answer as you type.", keywords: "scientific maths math sum sin cos log" },
  { id: "bmi-calculator", name: "BMI Calculator", category: "calculators", summary: "Work out body mass index in kg and cm or in lb, ft and in.", keywords: "body mass index weight height health" },
  { id: "discount-calculator", name: "Discount Calculator", category: "calculators", summary: "Find the sale price and what you save, with coupons and sales tax.", keywords: "sale percent off price coupon" },
  { id: "percentage-calculator", name: "Percentage Calculator", category: "calculators", summary: "Work out percentages, increases, decreases and differences.", keywords: "percent discount" },
  { id: "age-calculator", name: "Age Calculator", category: "calculators", summary: "Find an exact age in years, months and days.", keywords: "birthday born" },
  { id: "date-difference", name: "Date Difference", category: "calculators", summary: "Count the days, weeks and months between two dates, or add days to a date.", keywords: "days between" },
  { id: "time-difference", name: "Time Difference", category: "calculators", summary: "Find the time between two clock times, and add up hours.", keywords: "hours minutes shift" },
  { id: "unit-converter", name: "Unit Converter", category: "calculators", summary: "Convert length, weight, temperature, area, volume, speed and data.", keywords: "metric imperial convert" },
  { id: "gpa-calculator", name: "GPA Calculator", category: "calculators", summary: "Work out your GPA from grades and credits.", keywords: "grade point average grades college university" },
  { id: "roman-numerals", name: "Roman Numerals", category: "calculators", summary: "Turn numbers into Roman numerals and back, one symbol at a time.", keywords: "roman numeral convert mmxxvi year" },
  { id: "average-calculator", name: "Average Calculator", category: "calculators", summary: "Paste numbers to get the mean, median, mode, spread and a picture of them.", keywords: "mean median mode standard deviation statistics stats range quartile" },

  // Money
  { id: "loan-calculator", name: "Loan Calculator", category: "money", summary: "Find the monthly payment and total interest on a loan.", keywords: "monthly payment mortgage home personal car" },
  { id: "car-loan-calculator", name: "Car Loan Calculator", category: "money", path: "loan-calculator/?preset=car", summary: "Plan a car loan payment, with a down payment and a trade-in.", keywords: "auto vehicle" },
  { id: "mortgage-calculator", name: "Mortgage Calculator", category: "money", path: "loan-calculator/?preset=home", summary: "See the monthly cost of a home, with the down payment, property tax and fees.", keywords: "home house loan property" },
  { id: "compound-interest", name: "Compound Interest Calculator", category: "money", summary: "See how savings grow with interest and monthly additions, year by year.", keywords: "savings grow interest calculator" },
  { id: "tip-calculator", name: "Tip and Bill Splitter", category: "money", summary: "Add a tip and split the bill between friends.", keywords: "restaurant gratuity split share" },
  { id: "pay-converter", name: "Hourly to Yearly Pay", category: "money", summary: "Turn hourly pay into weekly, monthly and yearly pay, or the other way round.", keywords: "salary wage income hourly annual" },
  { id: "fd-calculator", name: "Fixed Deposit Calculator", category: "money", summary: "See what a fixed deposit, term deposit, CD or GIC is worth when it matures.", keywords: "fd gic cd certificate term deposit interest compound" },
  { id: "sip-calculator", name: "Monthly Investment Calculator", category: "money", summary: "See what a monthly investment could grow to.", keywords: "monthly invest savings recurring dollar cost averaging" },
  { id: "investment-calculator", name: "Investment Calculator", category: "money", summary: "Compare a one-time investment with monthly investing.", keywords: "mutual fund lump sum returns" },
  { id: "sales-tax-calculator", name: "Sales Tax Calculator", category: "money", summary: "Add sales tax, VAT or GST to a price, or take it out of a price that already has it.", keywords: "vat gst tax reverse inclusive exclusive receipt" },
  { id: "unit-price", name: "Unit Price Comparer", category: "money", summary: "Compare packs of different sizes and see which one costs less for the same amount.", keywords: "grocery price per kg per litre best value compare deal" },

  // Time and date
  { id: "stopwatch", name: "Stopwatch", category: "time", summary: "Time anything to a hundredth of a second, with laps.", keywords: "timer lap split chronometer" },
  { id: "countdown-timer", name: "Countdown Timer", category: "time", summary: "Count down to a date or for a set number of minutes, with a sound at the end.", keywords: "alarm timer pomodoro" },
  { id: "world-clock", name: "World Clock", category: "time", summary: "See the time in cities around the world.", keywords: "global time zones" },
  { id: "time-zone-converter", name: "Time Zone Converter", category: "time", summary: "Convert a time from one time zone to others.", keywords: "meeting planner" },
  { id: "pomodoro-timer", name: "Pomodoro Timer", category: "time", summary: "Work in focus sessions with short and long breaks, and see what you did today.", keywords: "focus tomato study timer productivity break" },
  { id: "sleep-calculator", name: "Sleep Calculator", category: "time", summary: "Find a bedtime or alarm time that ends on a full sleep cycle.", keywords: "bedtime wake alarm cycles rest" },
  { id: "metronome", name: "Metronome", category: "time", summary: "Keep time with a steady click, with tap tempo, accents and beats in a bar.", keywords: "bpm tempo music practice beat click" },

  // Social media
  { id: "social-image", name: "Social Image Maker", category: "social", summary: "Fit a picture to 18 social media sizes, see what the app covers, add a title and save one size or all of them.", keywords: "resize post banner" },
  { id: "instagram-profile", name: "Instagram Profile Picture", category: "social", path: "social-image/?preset=ig-profile", summary: "Fit a photo into a round Instagram profile picture.", keywords: "avatar square" },
  { id: "instagram-post", name: "Instagram Post Size", category: "social", path: "social-image/?preset=ig-portrait", summary: "Crop a picture to square, portrait or landscape post sizes.", keywords: "feed" },
  { id: "youtube-thumbnail-maker", name: "YouTube Thumbnail Maker", category: "social", path: "social-image/?preset=yt-thumb", summary: "Make a 1280 × 720 thumbnail with a title on it.", keywords: "video cover" },
  { id: "x-banner", name: "X Banner Maker", category: "social", path: "social-image/?preset=x-banner", summary: "Make a 1500 × 500 header picture for X (Twitter).", keywords: "twitter header" },
  { id: "youtube-thumbnail-downloader", name: "YouTube Thumbnail Downloader", category: "social", summary: "Get the thumbnail pictures of one or more YouTube videos, in every size.", keywords: "video save shorts" },

  // Fun
  { id: "dice-roller", name: "Dice Roller", category: "fun", summary: "Roll up to 12 dice of any kind, and keep the ones you want.", keywords: "d20 d6 roll random board game rpg" },
  { id: "coin-flip", name: "Coin Flip", category: "fun", summary: "Flip one coin or thousands, name the sides and track streaks.", keywords: "toss random" },
  { id: "random-picker", name: "Random Picker", category: "fun", summary: "Spin a wheel, pick several winners, split teams or draw numbers.", keywords: "wheel spinner giveaway draw teams groups lottery number generator" },
  { id: "reaction-time", name: "Reaction Time Test", category: "fun", summary: "Test your reaction time in rounds and see each try on a chart.", keywords: "reflex speed" },
  { id: "typing-test", name: "Typing Speed Test", category: "fun", summary: "Check typing speed and accuracy, with a speed chart and missed keys.", keywords: "wpm keyboard" },
  { id: "tally-counter", name: "Tally Counter", category: "fun", summary: "Count anything with big buttons, several counters and goals.", keywords: "clicker count tally people counter click" },
  { id: "keyboard-tester", name: "Keyboard Tester", category: "devices", summary: "Press every key and see which ones work, with a live layout and key codes.", keywords: "keys keyboard stuck ghosting test keycode" },
  { id: "mic-test", name: "Mic Test", category: "devices", summary: "Check that your microphone works, see the sound level and play back a short clip.", keywords: "microphone audio input level test" },
  { id: "webcam-test", name: "Webcam Test", category: "devices", summary: "See your camera live, check its resolution and frame rate, and take a snapshot.", keywords: "camera webcam video test resolution" },
  { id: "screen-test", name: "Screen Test", category: "devices", summary: "Look for dead pixels with full screen colours, and check grey steps and refresh rate.", keywords: "dead pixel monitor display refresh hz" },
  { id: "speaker-test", name: "Speaker Test", category: "devices", summary: "Play sound on the left, the right or both speakers, or a tone sweep.", keywords: "audio left right stereo headphones tone" },
  { id: "voice-recorder", name: "Voice Recorder", category: "media", summary: "Record your voice in the browser and save it as WebM or WAV.", keywords: "record audio microphone memo wav" },
  { id: "audio-trimmer", name: "Audio Trimmer", category: "media", summary: "Cut a sound file to the part you need, add fades and save it as WAV.", keywords: "cut trim mp3 wav ringtone fade" },
  { id: "screen-recorder", name: "Screen Recorder", category: "media", summary: "Record your screen, a window or a tab, with sound, and save the video.", keywords: "capture screen video record tab" },
  { id: "video-to-gif", name: "Video to GIF", category: "media", summary: "Turn a short part of a video into an animated GIF.", keywords: "gif animation convert mp4 clip" },
  { id: "video-frame-grabber", name: "Video Frame Grabber", category: "media", summary: "Save still pictures from a video, one at a time or across the whole clip.", keywords: "frame screenshot still thumbnail extract" },
];
