/*
  Flyer renderer.
  Draws one exhibitor onto the clean JISAD template (assets/flyer/base.jpg,
  the original artwork with its placeholder text removed) and returns a PNG.

  All positions are in the template's own units (289 x 238), measured on the
  original design, then multiplied by SCALE for a high-definition export.
*/
(function () {
  "use strict";

  const BASE_SRC = "assets/flyer/base.jpg?v=4";
  const W = 289;
  const H = 238;
  const SCALE = 10; // 2890 x 2380 px

  const C = {
    left: 8.6,
    textRight: 163,            // text never runs into the logo zone
    nameTop: 69.2,
    nameCap: 25.6,             // cap height of "STARTUP" on the original
    nameColor: "#434322",
    catCap: 11.2,              // cap height of "CATHEGORIE"
    catColor: "#A9AC3C",
    descTopGap: 7.6,
    descSize: 6.2,
    descMin: 3.6,
    descLine: 1.42,
    descBottom: 156.5,          // the olive band starts at 160
    descColor: "#1B1C0C",
    // Where the "Startup LOGO" circle was: the right side of the cream area.
    logoBox: { cx: 226, cy: 112, w: 110, h: 84 },
    logoRadius: 7,             // softens logos that come with a solid background
    band: { top: 160, bottom: 191 },
    bandColor: "#F4FBD8",
  };

  const FONT_NAME = '"Luckiest Guy"';
  const FONT_TEXT = '"Inter"';

  let basePromise = null;

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Image introuvable : " + src));
      img.src = src;
    });
  }

  function loadBase() {
    if (!basePromise) basePromise = loadImage(BASE_SRC).catch((e) => { basePromise = null; throw e; });
    return basePromise;
  }

  function loadFonts() {
    return Promise.all([
      document.fonts.load(`400 100px ${FONT_NAME}`, "AÉ"),
      document.fonts.load(`300 100px ${FONT_TEXT}`, "Aé"),
      document.fonts.load(`400 100px ${FONT_TEXT}`, "Aé"),
      document.fonts.load(`600 100px ${FONT_TEXT}`, "Aé"),
    ]);
  }

  /* Warm the cache so the first flyer opens instantly. */
  function preload() {
    return Promise.all([loadBase(), loadFonts()]).catch(() => {});
  }

  // Font size whose capital letters are `cap` units tall.
  function sizeForCap(ctx, family, weight, cap) {
    ctx.font = `${weight} 100px ${family}`;
    const m = ctx.measureText("H");
    const capRatio = (m.actualBoundingBoxAscent || 72) / 100;
    return cap / capRatio;
  }

  function wrapLines(ctx, text, maxW) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width <= maxW || !line) line = test;
      else { lines.push(line); line = w; }
    }
    if (line) lines.push(line);
    return lines;
  }

  // Split a name in two balanced lines.
  function splitBalanced(ctx, text) {
    const words = text.split(/\s+/);
    let best = [text], bestW = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
      const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
      if (w < bestW) { bestW = w; best = [a, b]; }
    }
    return best;
  }

  function fitWidth(ctx, text, maxW) {
    let t = text;
    if (ctx.measureText(t).width <= maxW) return t;
    while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
    return t.trimEnd() + "…";
  }

  function drawName(ctx, name) {
    const maxW = C.textRight - C.left;
    const text = name.toLocaleUpperCase("fr-FR");
    let size = sizeForCap(ctx, FONT_NAME, 400, C.nameCap);
    const capRatio = C.nameCap / size;
    ctx.font = `400 ${size}px ${FONT_NAME}`;

    let lines = [text];
    const oneLineW = ctx.measureText(text).width;
    if (oneLineW > maxW) {
      // 0.98: canvas rounds font sizes, so leave a hair of room.
      const shrunk = size * (maxW / oneLineW) * 0.98;
      const two = text.includes(" ") ? splitBalanced(ctx, text) : null;
      const twoW = two ? Math.max(...two.map((l) => ctx.measureText(l).width)) : Infinity;
      const twoSize = Math.min(size * 0.62, size * (maxW / twoW) * 0.98);
      if (two && twoSize > shrunk * 1.15) { lines = two; size = twoSize; }
      else size = shrunk;
      ctx.font = `400 ${size}px ${FONT_NAME}`;
    }

    ctx.fillStyle = C.nameColor;
    ctx.textBaseline = "alphabetic";
    const cap = size * capRatio;
    const lineGap = size * 0.98;
    let baseline = C.nameTop + cap;
    lines.forEach((l, i) => {
      ctx.fillText(fitWidth(ctx, l, maxW), C.left, baseline + i * lineGap);
    });
    return baseline + (lines.length - 1) * lineGap;
  }

  function drawCategory(ctx, categorie, nameBaseline) {
    if (!categorie) return nameBaseline;
    const maxW = C.textRight - C.left;
    let size = sizeForCap(ctx, FONT_TEXT, 300, C.catCap);
    const capRatio = C.catCap / size;
    const text = categorie.toLocaleUpperCase("fr-FR");
    ctx.font = `300 ${size}px ${FONT_TEXT}`;
    const w = ctx.measureText(text).width;
    if (w > maxW) size = Math.max(size * (maxW / w) * 0.98, size * 0.5);
    ctx.font = `300 ${size}px ${FONT_TEXT}`;
    ctx.fillStyle = C.catColor;
    const baseline = nameBaseline + 8.4 + size * capRatio;
    ctx.fillText(fitWidth(ctx, text, maxW), C.left - 0.3, baseline);
    return baseline;
  }

  function drawDescription(ctx, description, top) {
    if (!description) return;
    const maxW = C.textRight - C.left - 2;
    const room = C.descBottom - top;
    let size = C.descSize, lines;
    for (;;) {
      ctx.font = `400 ${size}px ${FONT_TEXT}`;
      lines = wrapLines(ctx, description, maxW);
      if (lines.length * size * C.descLine <= room || size <= C.descMin) break;
      size -= 0.2;
    }
    const lh = size * C.descLine;
    const maxLines = Math.max(1, Math.floor(room / lh));
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = fitWidth(ctx, lines[maxLines - 1] + "…", maxW);
    }
    ctx.fillStyle = C.descColor;
    lines.forEach((l, i) => ctx.fillText(l, C.left, top + size * 0.9 + i * lh));
  }

  function drawBand(ctx, ex) {
    const first = ex.stand ? "Stand " + ex.stand : "";
    const second = [ex.telephone, ex.site].filter(Boolean).join("   ·   ");
    const lines = [first, second].filter(Boolean);
    if (!lines.length) return;
    const maxW = C.textRight - C.left;
    const sizes = lines.length === 2 ? [5.4, 4.2] : [first ? 6 : 4.6];
    const weights = first ? [600, 400] : [400];
    const gap = 3.2;
    const total = sizes.reduce((a, s) => a + s * 0.73, 0) + gap * (lines.length - 1);
    let y = (C.band.top + C.band.bottom) / 2 - total / 2;
    ctx.fillStyle = C.bandColor;
    lines.forEach((l, i) => {
      ctx.font = `${weights[i]} ${sizes[i]}px ${FONT_TEXT}`;
      y += sizes[i] * 0.73;
      ctx.fillText(fitWidth(ctx, l, maxW), C.left, y);
      y += gap;
    });
  }

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toLocaleUpperCase("fr-FR");
  }

  // True when the logo file has a solid (non-transparent) background.
  function hasSolidBackground(logo) {
    try {
      const n = 24, c = document.createElement("canvas");
      c.width = c.height = n;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(logo, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data;
      const alphaAt = (px, py) => d[(py * n + px) * 4 + 3];
      return [alphaAt(0, 0), alphaAt(n - 1, 0), alphaAt(0, n - 1), alphaAt(n - 1, n - 1)].every((a) => a > 235);
    } catch (e) {
      return false;
    }
  }

  // The logo stands on its own, in place of the template's placeholder circle.
  function drawLogo(ctx, logo, name) {
    const { cx, cy, w, h } = C.logoBox;
    if (!logo) {
      ctx.fillStyle = C.nameColor;
      ctx.font = `400 ${h * 0.7}px ${FONT_NAME}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials(name), cx, cy + h * 0.04);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      return;
    }
    const solid = hasSolidBackground(logo);
    // Transparent logos are cropped to their artwork, so empty margins in the file don't shrink them.
    const src = solid ? fullBounds(logo) : artworkBounds(logo);
    const k = Math.min(w / src.sw, h / src.sh);
    const dw = src.sw * k, dh = src.sh * k, dx = cx - dw / 2, dy = cy - dh / 2;
    ctx.save();
    if (solid) {
      ctx.beginPath();
      ctx.roundRect(dx, dy, dw, dh, C.logoRadius);
      ctx.clip();
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(logo, src.sx, src.sy, src.sw, src.sh, dx, dy, dw, dh);
    ctx.restore();
  }

  function fullBounds(logo) {
    return { sx: 0, sy: 0, sw: logo.naturalWidth || logo.width || 1, sh: logo.naturalHeight || logo.height || 1 };
  }

  // Bounding box of the visible (non-transparent) pixels, in the image's own pixels.
  function artworkBounds(logo) {
    const full = fullBounds(logo);
    try {
      const scan = Math.min(1, 400 / Math.max(full.sw, full.sh));
      const cw = Math.max(1, Math.round(full.sw * scan)), ch = Math.max(1, Math.round(full.sh * scan));
      const c = document.createElement("canvas");
      c.width = cw; c.height = ch;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(logo, 0, 0, cw, ch);
      const d = x.getImageData(0, 0, cw, ch).data;
      let minX = cw, minY = ch, maxX = -1, maxY = -1;
      for (let py = 0; py < ch; py++) {
        for (let px = 0; px < cw; px++) {
          if (d[(py * cw + px) * 4 + 3] > 10) {
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
      if (maxX < 0) return full;
      const pad = 1; // keep anti-aliased edges
      minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
      maxX = Math.min(cw - 1, maxX + pad); maxY = Math.min(ch - 1, maxY + pad);
      return { sx: minX / scan, sy: minY / scan, sw: (maxX - minX + 1) / scan, sh: (maxY - minY + 1) / scan };
    } catch (e) {
      return full;
    }
  }

  /* Render one exhibitor. Resolves to { blob, url, width, height }. */
  async function render(ex) {
    const [base] = await Promise.all([loadBase(), loadFonts()]);
    const logo = ex.logo ? await loadImage(ex.logo).catch(() => null) : null;

    const canvas = document.createElement("canvas");
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(base, 0, 0, canvas.width, canvas.height);
    ctx.scale(SCALE, SCALE);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    const nameBaseline = drawName(ctx, ex.nom);
    const catBaseline = drawCategory(ctx, ex.categorie, nameBaseline);
    drawDescription(ctx, ex.description, catBaseline + C.descTopGap);
    drawBand(ctx, ex);
    drawLogo(ctx, logo, ex.nom);

    const blob = await new Promise((resolve, reject) => {
      try {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export impossible"))), "image/png");
      } catch (e) {
        // Happens when the page is opened straight from the disk (file://).
        reject(e);
      }
    });
    return { blob, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height };
  }

  window.JisadFlyer = { render, preload, size: { width: W * SCALE, height: H * SCALE } };
})();
