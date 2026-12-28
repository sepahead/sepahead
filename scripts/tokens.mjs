// scripts/tokens.mjs
// Shared design tokens + Haute-Maroquinerie / Bāgh-e Sepahr SVG craft helpers
// synchronized with the private_CV visual system (Prussian Sapphire, Warm
// Alabaster Parchment, Satin Champagne-Brass, Persian Turquoise, Antique Bronze,
// 8-point Girih rosettes, Mina-Khani vines, 28-SPI saddle stitching, and
// 45°-chiseled triple-blade couture rules). Zero dependencies; deterministic.

// Canonical CV color tokens (exact sRGB values from private_CV/DESIGN.md & main_en.tex)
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

const XML = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
export const escapeXML = (s) => String(s).replace(/[&<>"']/g, (c) => XML[c]);

// Approx rendered width of monospace text: ~0.6em advance per glyph + tracking.
export const charLen = (str, fontpx, track = 0) =>
  Math.round(str.length * 0.6 * fontpx + Math.max(0, str.length - 1) * track);

// A re-parametrised 3-stop sweep gradient (satin champagne/gold sheen gliding
// left→right along a metallic rail).
export function sweepDefs(id, { x1from, x1to, x2from, x2to, color, dur = "3.4s" }) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1from}" y1="0" x2="${x2from}" y2="0">
      <stop offset="0" stop-color="${color}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${color}" stop-opacity="0.88"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      <animate attributeName="x1" from="${x1from}" to="${x1to}" dur="${dur}" repeatCount="indefinite"/>
      <animate attributeName="x2" from="${x2from}" to="${x2to}" dur="${dur}" repeatCount="indefinite"/>
    </linearGradient>`;
}

// The verbatim hero/work-card block-cursor blink (1s, hard on/off).
export const CURBLINK_KEYFRAMES =
  "@keyframes curblink { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }";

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

// Card-scale Mina-Khani continuous vine & 8-lobed contact rosette
// (cvheritagecardminakhani from heritage_motifs.tex, scaled to crisp SVG px).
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

// Per-project carpet-family pattern matching private_CV's portfolio taxonomy:
// engram=Madakhel, pid-rs=Rectilinear Girih Diamond, crebain=Chahar-Bagh,
// ncp=Mina-Khani, atlas-datasets=Girih Rosette, supporting=Mina-Khani.
export function projectMotifPattern(slug, id, strokeClass = "silk-stroke", dotClass = "silk-dot") {
  if (slug === "engram") {
    // Madakhel reciprocal crown rails
    return `<pattern id="${id}" width="20" height="15.6" patternUnits="userSpaceOnUse">
      <path d="M0 12.3 C2.1 12.3 2.5 14.9 5 15 C7.5 14.9 7.9 12.3 10 12.3 C8.5 11.5 7.3 9.7 5 8.1 C2.7 9.7 1.5 11.5 0 12.3 M10 3.3 C12.1 3.3 12.5 0.7 15 0.6 C17.5 0.7 17.9 3.3 20 3.3 C18.5 4.1 17.3 5.9 15 7.5 C12.7 5.9 11.5 4.1 10 3.3" fill="none" class="${strokeClass}" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/>
    </pattern>`;
  }
  if (slug === "pid-rs") {
    // Nested girih diamond lattice (cvheritagediamond)
    return `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M0 8 L8 0 L16 8 L8 16 Z M5.2 8 L8 5.2 L10.8 8 L8 10.8 Z" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linejoin="round"/>
    </pattern>`;
  }
  if (slug === "crebain") {
    // Chahar-bagh octagonal basin + doubled water rills
    return `<pattern id="${id}" width="26" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 8.4 H10.6 M15.4 8.4 H26 M0 9.6 H10.6 M15.4 9.6 H26 M12.4 0 V6.4 M12.4 11.6 V18 M13.6 0 V6.4 M13.6 11.6 V18 M11.6 6.4 H14.4 L15.4 7.6 V10.4 L14.4 11.6 H11.6 L10.6 10.4 V7.6 Z M13 7.5 L14.3 9 L13 10.5 L11.7 9 Z" fill="none" class="${strokeClass}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5.5 15 L6.3 13.7 L7.1 15 L6.3 16.3 Z M19.7 3 L20.5 1.7 L21.3 3 L20.5 4.3 Z" class="${dotClass}"/>
    </pattern>`;
  }
  if (slug === "atlas-datasets") {
    return girihRosettePattern(id, 22, strokeClass, dotClass);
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

// Tapered lens polygon for a top or bottom Art Deco crown at y.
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

// Standard dark + light CSS rules for a stitched leather folio card/panel.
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

// Render the embossed-leather stitched folio frame layers (welt + stitch + well
// + silk pattern + top & bottom 3-zone metallic crowns).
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
// Three parallel 45°-chiseled metallic blades: Antique Bronze (top), Prussian
// Sapphire-Teal (middle), Satin Champagne-Gold (bottom), with subtle micro
// saddle stitching along each blade.
// ---------------------------------------------------------------------------
export function tripleBladeMarkup({ x1, x2, y, compact = false }) {
  const dy = compact ? 3.2 : 4.2;
  const h1 = compact ? 1.0 : 1.35;
  const h2 = compact ? 0.85 : 1.05;
  const h3 = compact ? 0.9 : 1.1;
  const ch = (ax, bx, cy, hh) =>
    `M${f2(ax + hh)} ${f2(cy - hh)} H${f2(bx)} L${f2(bx - hh)} ${f2(cy + hh)} H${f2(ax)} Z`;
  const b1 = ch(x1, x2, y - dy, h1);
  const b2 = ch(x1 + 6, x2 - 6, y, h2);
  const b3 = ch(x1 + 12, x2 - 12, y + dy, h3);
  return `<g class="triple-blade">
    <path d="${b1}" class="blade-bronze"/>
    <line x1="${f2(x1 + 3)}" y1="${f2(y - dy)}" x2="${f2(x2 - 3)}" y2="${f2(y - dy)}" class="blade-stitch"/>
    <path d="${b2}" class="blade-teal"/>
    <line x1="${f2(x1 + 9)}" y1="${f2(y)}" x2="${f2(x2 - 9)}" y2="${f2(y)}" class="blade-stitch"/>
    <path d="${b3}" class="blade-gold"/>
    <line x1="${f2(x1 + 15)}" y1="${f2(y + dy)}" x2="${f2(x2 - 15)}" y2="${f2(y + dy)}" class="blade-stitch"/>
  </g>`;
}

export const TRIPLE_BLADE_CSS = {
  dark: `
    .blade-bronze { fill: ${CV.bannerBronze}; opacity: 0.92; }
    .blade-teal   { fill: ${CV.turquoise[0]}; opacity: 0.82; }
    .blade-gold   { fill: ${CV.bannerChampagne}; opacity: 0.88; }
    .blade-stitch { stroke: ${CV.bannerDeep}; stroke-opacity: 0.42; stroke-width: 0.7; stroke-dasharray: 2.2 2.4; stroke-linecap: round; }`,
  light: `
      .blade-bronze { fill: ${CV.bronze[1]}; opacity: 0.88; }
      .blade-teal   { fill: ${CV.turquoiseMid[1]}; opacity: 0.82; }
      .blade-gold   { fill: ${CV.headerGold}; opacity: 0.88; }
      .blade-stitch { stroke: #ffffff; stroke-opacity: 0.55; }`,
};

// Faceted Art Deco registration diamond & Morning Star celestial spark
// (\heritagecornerstarspark / registration diamond in main_en.tex).
export function regDiamond(cx, cy, r = 4.2, cls = "reg-diamond") {
  return `<polygon points="${f2(cx)},${f2(cy - r)} ${f2(cx + r)},${f2(cy)} ${f2(cx)},${f2(cy + r)} ${f2(cx - r)},${f2(cy)}" class="${cls}"/>`;
}

export function starSpark(cx, cy, r = 9, cls = "star-spark") {
  const inner = r * 0.16;
  return `<g class="${cls}">
    <path d="M${f2(cx)} ${f2(cy - r)} L${f2(cx + inner)} ${f2(cy - inner)} L${f2(cx + r)} ${f2(cy)} L${f2(cx + inner)} ${f2(cy + inner)} L${f2(cx)} ${f2(cy + r)} L${f2(cx - inner)} ${f2(cy + inner)} L${f2(cx - r)} ${f2(cy)} L${f2(cx - inner)} ${f2(cy - inner)} Z"/>
    <circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r * 0.42)}" fill="none" stroke="currentColor" stroke-width="0.6" stroke-opacity="0.55"/>
  </g>`;
}
