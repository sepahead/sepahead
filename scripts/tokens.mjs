// scripts/tokens.mjs
// Shared design tokens + Haute-Maroquinerie / Bāgh-e Sepahr SVG craft helpers
// synchronized 1:1 with private_CV/final_generic (Prussian Sapphire, Warm
// Alabaster Parchment, Satin Champagne-Brass, Persian Turquoise, Antique Bronze,
// 8-point Girih rosettes, lotus-fan palmettes, Mina-Khani vines, 28-SPI saddle
// stitching, 45°-chiseled triple-blade couture rules, and traced calligraphic
// signature strokes). Zero dependencies; deterministic.

// Canonical CV color tokens (exact sRGB values from private_CV/final_generic)
export const CV = {
  // Midnight Prussian Sapphire leather & satin brass (dark mode + luxury masthead)
  bannerDeep: "#0d1826",
  bannerMid: "#1b2e43",
  bannerSurface: "#101e2f",
  bannerWell: "#0b1522",
  bannerIvory: "#faf8f2",
  bannerPearl: "#d6dee6",
  bannerChampagne: "#eadbb9",
  bannerGold: "#c2a874",
  bannerBronze: "#947642",
  bannerLabel: "#c8b99b",
  headerGold: "#dca520",

  // Warm Alabaster Parchment & Prussian Slate (light mode)
  parchment: "#f7f3e9",
  weltLight: "#efe7d6",
  wellLight: "#fcfaf5",
  lightBg: "#ecf0f1",
  mineralBlue: "#d2e0e2",
  dateBg: "#f2ebda",
  prussianInk: "#233446",
  primary: "#2c3e50",
  pineTeal: "#175251",
  mutedLight: "#51606e",
  hairlineLight: "#b8c1c7",
  hairlineDark: "#263a4f",

  // Haft-Rang mineral heritage accents ([dark, light])
  turquoise: ["#4ec6c2", "#195554"],
  turquoiseMid: ["#5ac0bc", "#1f6968"],
  lapis: ["#7cb8dc", "#1f3f60"],
  bronze: ["#c2a874", "#8a5e00"],
  saffron: ["#dca520", "#9c6d0d"],
  pomegranate: ["#d99b8c", "#743e37"],
  emerald: ["#34d399", "#047053"],
  amethyst: ["#c99be8", "#683666"],
};

// [dark, light]
export const PALETTE = {
  ink: [CV.bannerIvory, CV.prussianInk],
  muted: ["#9baab9", CV.mutedLight],
  rule: [CV.hairlineDark, CV.hairlineLight],
  flow: [CV.bannerChampagne, CV.turquoiseMid[1]],
  accents: {
    frontier: CV.lapis,
    pulse: CV.turquoise,
    work: CV.bronze,
    toolbox: ["#dca520", "#8a5e00"],
    agentic: CV.emerald,
    elsewhere: CV.pomegranate,
  },
  panel: {
    dark: {
      welt: "#132336",
      well: "#0d1826",
      fill: "#101e2f",
      fillOpacity: 1,
      stroke: "#c2a874",
      strokeOpacity: 0.34,
      innerStroke: "#24394f",
      stitch: "#c2a874",
    },
    light: {
      welt: "#efe7d6",
      well: "#fbf9f3",
      fill: "#f7f3e9",
      fillOpacity: 1,
      stroke: "#8f7a56",
      strokeOpacity: 0.45,
      innerStroke: "#d8ccb4",
      stitch: "#9c7e47",
    },
  },
};

export const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
export const SANS =
  "'Source Sans 3', 'Source Sans Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";
export const SERIF =
  "'Latin Modern Roman', 'Palatino Linotype', 'Book Antiqua', Georgia, serif";

const XML = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
export const escapeXML = (s) => String(s).replace(/[&<>"']/g, (c) => XML[c]);

// Proportional Source Sans advance estimator (including optional tracking).
export function sansLen(str, fontpx, track = 0) {
  let units = 0;
  for (const ch of str) {
    if ("ilI1.,:;|!' ".includes(ch)) units += 0.32;
    else if ("mwMW@#%&".includes(ch)) units += 0.84;
    else if (/[A-Z]/.test(ch)) units += 0.64;
    else units += 0.54;
  }
  return Math.round(units * fontpx + Math.max(0, str.length - 1) * track);
}

// Approx rendered width of monospace text (retained for compatibility).
export const charLen = (str, fontpx, track = 0) =>
  Math.round(str.length * 0.6 * fontpx + Math.max(0, str.length - 1) * track);

// A re-parametrised 3-stop subtle metallic sheen gradient.
export function sweepDefs(id, { x1from, x1to, x2from, x2to, color, dur = "4.8s" }) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1from}" y1="0" x2="${x2from}" y2="0">
      <stop offset="0" stop-color="${color}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${color}" stop-opacity="0.72"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      <animate attributeName="x1" from="${x1from}" to="${x1to}" dur="${dur}" repeatCount="indefinite"/>
      <animate attributeName="x2" from="${x2from}" to="${x2to}" dur="${dur}" repeatCount="indefinite"/>
    </linearGradient>`;
}

// ---------------------------------------------------------------------------
// Authentic Calligraphic "SM" Signature Monogram
// Traced directly from private_CV/final_generic/my_signature.png into three
// continuous pen-order cubic Bézier strokes (normalized 0..100 x 0..130) plus
// an optional graceful reed-pen flourish for live ink-drawing animation.
// ---------------------------------------------------------------------------
export const SIGNATURE_STROKES = [
  // Stroke 1: Upper S-hook -> tall crest -> sharp left elbow -> rising waist -> plunging S-stem
  {
    id: "sig1",
    d: "M42 26 C44 19 46 11 46.5 4.5 C40 12 24 34 7.5 58.5 C6 60.5 8 61.5 13 59.5 C26 54.5 44 47.5 56 44.5 C58 44 58.5 46 56.5 49.5 C44 70 25 99 9.5 124.5",
    length: 300,
    width: 4.4,
  },
  // Stroke 2: Upward serif return from lower S-foot -> sweeping diagonal cross into base of M
  {
    id: "sig2",
    d: "M10.5 123 C16 105 23 85 27.5 66.5 C28.2 64 29.8 64.5 32 67 C45 78 60 88 73.5 113.5",
    length: 136,
    width: 4.1,
  },
  // Stroke 3: M left inner stroke -> upper dip -> tall right crest -> plunging M right leg
  {
    id: "sig3",
    d: "M58.5 68.5 C63.5 59 68.5 48 73 39.5 C74.2 37.5 75.5 38.5 75.5 42 C75.5 47 75.2 52 76.5 53.5 C78 55 81 51 84.5 44 C88.5 36.5 92 29.5 94.5 24 C95.5 22 96 24.5 94.5 30 C89.5 56 82 88 75 114",
    length: 192,
    width: 4.3,
  },
];

// Graceful calligraphic reed-pen (qalam) trailing underline flourish beneath the monogram
export const SIGNATURE_FLOURISH = {
  id: "sig4",
  d: "M-8 134 C22 128 62 126 108 131 C116 132 118 135 106 137 C86 140 58 141 36 140",
  length: 215,
  width: 2.0,
};

// ---------------------------------------------------------------------------
// Heritage Geometric Silk Patterns (pure vector translations from
// private_CV/final_generic/heritage_motifs.tex; theme-adaptive via CSS class).
// ---------------------------------------------------------------------------

const f2 = (n) => Number(n.toFixed(2));

function polarPath(cx, cy, pairs) {
  return (
    pairs
      .map(([deg, r], i) => {
        const rad = (deg * Math.PI) / 180;
        return `${i ? "L" : "M"}${f2(cx + r * Math.cos(rad))} ${f2(cy + r * Math.sin(rad))}`;
      })
      .join(" ") + " Z"
  );
}

// Eight-point girih rosette silk pattern (cvheritagerosette).
export function girihRosettePattern(id, tile = 26, strokeClass = "silk-stroke", dotClass = "silk-dot") {
  const c = tile / 2;
  const s = tile / 3.25;
  const star16 = polarPath(c, c, [
    [90, 1.38 * s], [67.5, 0.84 * s], [45, 1.16 * s], [22.5, 0.84 * s],
    [0, 1.38 * s], [-22.5, 0.84 * s], [-45, 1.16 * s], [-67.5, 0.84 * s],
    [-90, 1.38 * s], [-112.5, 0.84 * s], [-135, 1.16 * s], [-157.5, 0.84 * s],
    [180, 1.38 * s], [157.5, 0.84 * s], [135, 1.16 * s], [112.5, 0.84 * s],
  ]);
  const oct = polarPath(c, c, [
    [22.5, 0.62 * s], [67.5, 0.62 * s], [112.5, 0.62 * s], [157.5, 0.62 * s],
    [202.5, 0.62 * s], [247.5, 0.62 * s], [292.5, 0.62 * s], [337.5, 0.62 * s],
  ]);
  const petals = [0, 45, 90, 135, 180, 225, 270, 315]
    .map((deg) => {
      const r = (deg * Math.PI) / 180;
      const cos = Math.cos(r);
      const sin = Math.sin(r);
      const pt = (x, y) => `${f2(c + (x * cos - y * sin) * s)} ${f2(c + (x * sin + y * cos) * s)}`;
      return `M${pt(0.12, 0)} C${pt(0.3, 0.16)} ${pt(0.52, 0.16)} ${pt(0.7, 0)} C${pt(0.52, -0.16)} ${pt(0.3, -0.16)} ${pt(0.12, 0)}`;
    })
    .join(" ");
  return `<pattern id="${id}" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">
      <path d="${star16} ${oct} ${petals}" fill="none" class="${strokeClass}" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${c}" cy="${c}" r="${f2(0.08 * s)}" class="${dotClass}"/>
    </pattern>`;
}

// Compact lotus-fan palmette guard band (cvheritagelotusfan from heritage_motifs.tex).
export function lotusFanPattern(id, strokeClass = "fan-stroke", dotClass = "fan-dot") {
  return `<pattern id="${id}" width="22.4" height="19.2" patternUnits="userSpaceOnUse">
      <path d="M0 10.5 C2.2 10.5 3.3 9.5 4.7 8.1 M22.4 10.5 C20.2 10.5 19.1 9.5 17.7 8.1 M11.2 18.4 V14.5 M10.7 15.6 C8.4 17.2 5.8 16.9 4.2 14.8 C7.3 14.4 9.3 14.6 10.7 15.6 M11.7 15.6 C14.0 17.2 16.6 16.9 18.2 14.8 C15.1 14.4 13.1 14.6 11.7 15.6 M11.2 14.5 C8.4 13.4 6.1 11.5 4.7 8.1 C6.9 8.7 8.2 7.8 8.6 6.1 C7.9 4.8 8.8 3.6 11.2 1.0 C13.6 3.6 14.5 4.8 13.8 6.1 C14.2 7.8 15.5 8.7 17.7 8.1 C16.3 11.5 14.0 13.4 11.2 14.5 M11.2 12.8 L6.0 7.9 M11.2 12.8 L8.6 6.0 M11.2 12.8 L11.2 1.0 M11.2 12.8 L13.8 6.0 M11.2 12.8 L16.4 7.9 M11.2 13.0 L12.8 10.8 L11.2 8.5 L9.6 10.8 Z" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="11.2" cy="10.8" r="0.55" class="${dotClass}"/>
    </pattern>`;
}

// Card-scale Mina-Khani continuous vine & 8-lobed contact rosette (cvheritagecardminakhani).
export function minaKhaniPattern(id, strokeClass = "silk-stroke", dotClass = "silk-dot") {
  const w = 24;
  const h = 16.8;
  return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">
      <path d="M0 0 C5.3 0.1 6.1 7.5 12 8.4 C17.9 9.3 18.7 16.7 24 16.8 M0 16.8 C5.3 16.7 6.1 9.3 12 8.4 C17.9 7.5 18.7 0.1 24 0" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linecap="round"/>
      <path d="M12 5.16 C12.36 6.32 13.44 6.76 14.44 6.1 C13.96 7.22 14.44 8.08 15.44 8.4 C14.44 8.72 13.96 9.58 14.44 10.7 C13.44 10.04 12.36 10.48 12 11.64 C11.64 10.48 10.56 10.04 9.56 10.7 C10.04 9.58 9.56 8.72 8.56 8.4 C9.56 8.08 10.04 7.22 9.56 6.1 C10.56 6.76 11.64 6.32 12 5.16 Z" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="1.05" class="${dotClass}"/>
      <circle cx="24" cy="0" r="1.05" class="${dotClass}"/>
      <circle cx="0" cy="16.8" r="1.05" class="${dotClass}"/>
      <circle cx="24" cy="16.8" r="1.05" class="${dotClass}"/>
    </pattern>`;
}

// Per-project carpet-family pattern matching private_CV's portfolio taxonomy.
export function projectMotifPattern(slug, id, strokeClass = "silk-stroke", dotClass = "silk-dot") {
  if (slug === "engram") {
    return `<pattern id="${id}" width="20" height="15.6" patternUnits="userSpaceOnUse">
      <path d="M0 12.3 C2.1 12.3 2.5 14.9 5 15 C7.5 14.9 7.9 12.3 10 12.3 C8.5 11.5 7.3 9.7 5 8.1 C2.7 9.7 1.5 11.5 0 12.3 M10 3.3 C12.1 3.3 12.5 0.7 15 0.6 C17.5 0.7 17.9 3.3 20 3.3 C18.5 4.1 17.3 5.9 15 7.5 C12.7 5.9 11.5 4.1 10 3.3" fill="none" class="${strokeClass}" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/>
    </pattern>`;
  }
  if (slug === "pid-rs") {
    return `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M0 8 L8 0 L16 8 L8 16 Z M5.2 8 L8 5.2 L10.8 8 L8 10.8 Z" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linejoin="round"/>
    </pattern>`;
  }
  if (slug === "crebain") {
    return `<pattern id="${id}" width="26" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 8.4 H10.6 M15.4 8.4 H26 M0 9.6 H10.6 M15.4 9.6 H26 M12.4 0 V6.4 M12.4 11.6 V18 M13.6 0 V6.4 M13.6 11.6 V18 M11.6 6.4 H14.4 L15.4 7.6 V10.4 L14.4 11.6 H11.6 L10.6 10.4 V7.6 Z M13 7.5 L14.3 9 L13 10.5 L11.7 9 Z" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5.5 15 L6.3 13.7 L7.1 15 L6.3 16.3 Z M19.7 3 L20.5 1.7 L21.3 3 L20.5 4.3 Z" class="${dotClass}"/>
    </pattern>`;
  }
  if (slug === "atlas-datasets" || slug === "cortexel") {
    return girihRosettePattern(id, 22, strokeClass, dotClass);
  }
  if (slug === "melkor") {
    return lotusFanPattern(id, strokeClass, dotClass);
  }
  return minaKhaniPattern(id, strokeClass, dotClass);
}

// ---------------------------------------------------------------------------
// 3-Zone Art Deco Metallic Crown (Antique Bronze LEFT -> Sapphire-Teal MIDDLE
// -> Satin Champagne-Gold RIGHT), directly matching \cvleathercrown in main_en.tex.
// ---------------------------------------------------------------------------
export function crownGradientDefs(idPrefix) {
  return `<linearGradient id="${idPrefix}CrownD" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${CV.bannerBronze}" stop-opacity="0"/>
      <stop offset="10%" stop-color="${CV.bannerBronze}" stop-opacity="0.92"/>
      <stop offset="33%" stop-color="${CV.bannerBronze}" stop-opacity="0.95"/>
      <stop offset="39%" stop-color="${CV.turquoise[0]}" stop-opacity="0.92"/>
      <stop offset="61%" stop-color="${CV.turquoise[0]}" stop-opacity="0.92"/>
      <stop offset="67%" stop-color="${CV.bannerChampagne}" stop-opacity="0.95"/>
      <stop offset="90%" stop-color="${CV.bannerChampagne}" stop-opacity="0.90"/>
      <stop offset="100%" stop-color="${CV.bannerChampagne}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${idPrefix}CrownL" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${CV.bronze[1]}" stop-opacity="0"/>
      <stop offset="10%" stop-color="${CV.bronze[1]}" stop-opacity="0.88"/>
      <stop offset="33%" stop-color="${CV.bronze[1]}" stop-opacity="0.92"/>
      <stop offset="39%" stop-color="${CV.turquoiseMid[1]}" stop-opacity="0.90"/>
      <stop offset="61%" stop-color="${CV.turquoiseMid[1]}" stop-opacity="0.90"/>
      <stop offset="67%" stop-color="${CV.headerGold}" stop-opacity="0.92"/>
      <stop offset="90%" stop-color="${CV.headerGold}" stop-opacity="0.86"/>
      <stop offset="100%" stop-color="${CV.headerGold}" stop-opacity="0"/>
    </linearGradient>`;
}

export function crownMarkup({ x, w, y, inset = 18, halfH = 1.1, idPrefix }) {
  const x0 = f2(x + inset);
  const x3 = f2(x + w - inset);
  const x1 = f2(x + w * 0.22);
  const x2 = f2(x + w * 0.78);
  const d = `M${x0} ${f2(y)} L${x1} ${f2(y - halfH)} L${x2} ${f2(y - halfH)} L${x3} ${f2(y)} L${x2} ${f2(y + halfH)} L${x1} ${f2(y + halfH)} Z`;
  return `<path d="${d}" class="crown-dark" fill="url(#${idPrefix}CrownD)"/>
    <path d="${d}" class="crown-light" fill="url(#${idPrefix}CrownL)"/>`;
}

// Shared Haute-Maroquinerie Leather Folio gradients & CSS rules.
export function folioGradientDefs(idPrefix) {
  return `<linearGradient id="${idPrefix}WeltD" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#192c42"/>
      <stop offset="50%" stop-color="#112032"/>
      <stop offset="100%" stop-color="#0b1523"/>
    </linearGradient>
    <linearGradient id="${idPrefix}WellD" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0d1826"/>
      <stop offset="100%" stop-color="#132336"/>
    </linearGradient>
    <linearGradient id="${idPrefix}WeltL" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f6f1e4"/>
      <stop offset="55%" stop-color="#efe6d3"/>
      <stop offset="100%" stop-color="#e5d9c0"/>
    </linearGradient>
    <linearGradient id="${idPrefix}WellL" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fdfcf8"/>
      <stop offset="100%" stop-color="#f6f1e5"/>
    </linearGradient>
    ${crownGradientDefs(idPrefix)}`;
}

export function folioCSS(idPrefix) {
  return {
    dark: `
    .folio-welt { fill: url(#${idPrefix}WeltD); stroke: #c2a874; stroke-opacity: 0.34; stroke-width: 1; }
    .folio-well { fill: url(#${idPrefix}WellD); stroke: #243a52; stroke-opacity: 0.78; stroke-width: 0.85; }
    .folio-groove { fill: none; stroke: #050b13; stroke-opacity: 0.55; stroke-width: 2.2; }
    .folio-stitch-sh { fill: none; stroke: #040910; stroke-opacity: 0.52; stroke-width: 0.95; stroke-linecap: round; stroke-dasharray: 3.4 3.2; }
    .folio-stitch { fill: none; stroke: #c2a874; stroke-opacity: 0.50; stroke-width: 0.78; stroke-linecap: round; stroke-dasharray: 3.4 3.2; }
    .folio-highlight { fill: none; stroke: #eadbb9; stroke-opacity: 0.14; stroke-width: 0.75; }
    .silk-stroke { stroke: #c2a874; stroke-opacity: 0.085; }
    .silk-dot { fill: #eadbb9; fill-opacity: 0.095; }
    .crown-light { display: none; }
    .crown-dark { display: inline; }`,
    light: `
      .folio-welt { fill: url(#${idPrefix}WeltL); stroke: #8d764c; stroke-opacity: 0.44; }
      .folio-well { fill: url(#${idPrefix}WellL); stroke: #cbbda0; stroke-opacity: 0.75; }
      .folio-groove { stroke: #9d865d; stroke-opacity: 0.16; }
      .folio-stitch-sh { stroke: #6a5533; stroke-opacity: 0.24; }
      .folio-stitch { stroke: #a58449; stroke-opacity: 0.52; }
      .folio-highlight { stroke: #ffffff; stroke-opacity: 0.80; }
      .silk-stroke { stroke: #1f3f60; stroke-opacity: 0.065; }
      .silk-dot { fill: #1f3f60; fill-opacity: 0.075; }
      .crown-dark { display: none; }
      .crown-light { display: inline; }`,
  };
}

export function folioFrameMarkup({
  x = 0.5,
  y = 0.5,
  w,
  h,
  rx = 14,
  welt = 5,
  idPrefix,
  patternId = null,
  bottomCrown = true,
  crownInset = 22,
  crownHalfH = 1.05,
}) {
  const sInset = welt / 2;
  const sRx = Math.max(2, rx - sInset);
  const wRx = Math.max(2, rx - welt);
  const innerX = f2(x + welt);
  const innerY = f2(y + welt);
  const innerW = f2(w - welt * 2);
  const innerH = f2(h - welt * 2);
  const stX = f2(x + sInset);
  const stY = f2(y + sInset);
  const stW = f2(w - welt);
  const stH = f2(h - welt);
  const patternLayer = patternId
    ? `\n    <rect x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" rx="${wRx}" fill="url(#${patternId})"/>`
    : "";
  const bottomCrownMarkup = bottomCrown
    ? `\n    ${crownMarkup({ x, w, y: y + h, inset: crownInset, halfH: crownHalfH * 0.85, idPrefix })}`
    : "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="folio-welt"/>
    <line x1="${f2(x + rx)}" y1="${f2(y + 1)}" x2="${f2(x + w - rx)}" y2="${f2(y + 1)}" class="folio-highlight"/>
    <rect x="${stX}" y="${stY}" width="${stW}" height="${stH}" rx="${sRx}" class="folio-groove"/>
    <rect x="${f2(stX + 0.3)}" y="${f2(stY + 0.5)}" width="${stW}" height="${stH}" rx="${sRx}" class="folio-stitch-sh"/>
    <rect x="${stX}" y="${stY}" width="${stW}" height="${stH}" rx="${sRx}" class="folio-stitch"/>
    <rect x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" rx="${wRx}" class="folio-well"/>${patternLayer}
    ${crownMarkup({ x, w, y, inset: crownInset, halfH: crownHalfH, idPrefix })}${bottomCrownMarkup}`;
}

// ---------------------------------------------------------------------------
// Triple-Blade Chiseled Couture Rule (\cvsection & \cvsubrule in main_en.tex).
// Three parallel metallic stitched blades: Antique Bronze (top), Prussian
// Sapphire-Teal (middle), Satin Champagne-Gold (bottom).
// Supports direction: "both" (default), "left" (tapers outward left),
// or "right" (tapers outward right) for centered \cvsection symmetry.
// ---------------------------------------------------------------------------
export function tripleBladeMarkup({ x1, x2, y, compact = false, align = "both" }) {
  const dy = compact ? 3.1 : 3.9;
  const h1 = compact ? 0.9 : 1.15;
  const h2 = compact ? 0.78 : 0.95;
  const h3 = compact ? 0.82 : 1.0;
  const step = compact ? 5 : 7;
  const ch = (ax, bx, cy, hh) =>
    `M${f2(ax + hh)} ${f2(cy - hh)} H${f2(bx)} L${f2(bx - hh)} ${f2(cy + hh)} H${f2(ax)} Z`;

  const l1 = x1;
  const r1 = x2;
  const l2 = align === "right" ? x1 : x1 + step;
  const r2 = align === "left" ? x2 : x2 - step;
  const l3 = align === "right" ? x1 : x1 + step * 2;
  const r3 = align === "left" ? x2 : x2 - step * 2;

  return `<g class="triple-blade">
    <path d="${ch(l1, r1, y - dy, h1)}" class="blade-bronze"/>
    <line x1="${f2(l1 + 3)}" y1="${f2(y - dy)}" x2="${f2(r1 - 3)}" y2="${f2(y - dy)}" class="blade-stitch"/>
    <path d="${ch(l2, r2, y, h2)}" class="blade-teal"/>
    <line x1="${f2(l2 + 3)}" y1="${f2(y)}" x2="${f2(r2 - 3)}" y2="${f2(y)}" class="blade-stitch"/>
    <path d="${ch(l3, r3, y + dy, h3)}" class="blade-gold"/>
    <line x1="${f2(l3 + 3)}" y1="${f2(y + dy)}" x2="${f2(r3 - 3)}" y2="${f2(y + dy)}" class="blade-stitch"/>
  </g>`;
}

export const TRIPLE_BLADE_CSS = {
  dark: `
    .blade-bronze { fill: ${CV.bannerBronze}; opacity: 0.90; }
    .blade-teal   { fill: ${CV.turquoise[0]}; opacity: 0.78; }
    .blade-gold   { fill: ${CV.bannerChampagne}; opacity: 0.86; }
    .blade-stitch { stroke: ${CV.bannerDeep}; stroke-opacity: 0.42; stroke-width: 0.65; stroke-dasharray: 2.2 2.4; stroke-linecap: round; }`,
  light: `
      .blade-bronze { fill: ${CV.bronze[1]}; opacity: 0.86; }
      .blade-teal   { fill: ${CV.turquoiseMid[1]}; opacity: 0.80; }
      .blade-gold   { fill: ${CV.headerGold}; opacity: 0.86; }
      .blade-stitch { stroke: #ffffff; stroke-opacity: 0.55; }`,
};

// Faceted Art Deco registration diamond (\portsectionhead in portfolio_page.tex).
export function regDiamond(cx, cy, r = 4.0, cls = "reg-diamond") {
  return `<polygon points="${f2(cx)},${f2(cy - r)} ${f2(cx + r)},${f2(cy)} ${f2(cx)},${f2(cy + r)} ${f2(cx - r)},${f2(cy)}" class="${cls}"/>`;
}
