#!/usr/bin/env node
// scripts/socials.mjs
// Generates embossed stitched-leather / warm-parchment social pills matching
// private_CV/final_generic's Haute-Maroquinerie material language with crisp
// Source Sans typography (zero monospace). Preserves exact pill dimensions.
// Theme-adaptive (prefers-color-scheme), reduced-motion safe, zero deps.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CV, PALETTE, SANS, escapeXML, charLen } from "./tokens.mjs";
import { SOCIALS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const H = 48;
const PAD = 1;
const SEAT = 32;
const SEAT_RX = 9;
const SEAT_X = PAD + 12;
const SEAT_Y = (H - SEAT) / 2;
const GLYPH = 19;
const NAME_PX = 13.5;
const NAME_TRACK = 0.35;
const NAME_X = SEAT_X + SEAT + 13;
const NAME_Y = 29;
const PAD_R = 18;
const RX = 13;

const [inkD, inkL] = PALETTE.ink;

function render(s) {
  const [aD, aL] = s.accent;
  const label = s.label || s.name;
  // Preserve exact pill widths matching existing README embeds
  const W = s.iconOnly
    ? 58
    : 58 + charLen(label, 14, 0.5) + PAD_R + PAD;

  const scale = (GLYPH / 24).toFixed(4);
  const gx = SEAT_X + (SEAT - GLYPH) / 2;
  const gy = SEAT_Y + (SEAT - GLYPH) / 2;

  const rectX = PAD + 0.5;
  const rectW = W - 2 * PAD - 1;
  const rectH = H - 1;

  const aria = `${s.name} — ${s.handle}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>${escapeXML(aria)}</title>
  <defs>
    <linearGradient id="pillBgD" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#17283d"/>
      <stop offset="100%" stop-color="${CV.bannerDeep}"/>
    </linearGradient>
    <linearGradient id="pillBgL" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fcfaf4"/>
      <stop offset="100%" stop-color="${CV.weltLight}"/>
    </linearGradient>
  </defs>
  <style>
    :root { color-scheme: light dark; }
    .pill   { fill: url(#pillBgD); stroke: ${CV.bannerGold}; stroke-opacity: 0.42; stroke-width: 1; }
    .stitch { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.34; stroke-width: 0.7; stroke-linecap: round; stroke-dasharray: 2.8 2.8; }
    .seat   { fill: #0d1826; stroke: ${CV.bannerGold}; stroke-opacity: 0.56; stroke-width: 1; }
    .seat-in{ fill: ${aD}; fill-opacity: 0.14; stroke: ${aD}; stroke-opacity: 0.55; stroke-width: 0.7; }
    .glyph  { fill: ${aD}; }
    .name   { font: 600 ${NAME_PX}px ${SANS}; fill: ${inkD}; letter-spacing: ${NAME_TRACK}px; }
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 2.0; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #faf7ef; }
      .pill   { fill: url(#pillBgL); stroke: #947a4e; stroke-opacity: 0.54; }
      .stitch { stroke: #a58449; stroke-opacity: 0.46; }
      .seat   { fill: #ffffff; stroke: #947a4e; stroke-opacity: 0.56; }
      .seat-in{ fill: ${aL}; fill-opacity: 0.08; stroke: ${aL}; stroke-opacity: 0.46; }
      .glyph  { fill: ${aL}; }
      .name   { fill: ${inkL}; }
    }
  </style>
  <g class="badge-group">
    <rect x="${rectX}" y="0.5" width="${rectW}" height="${rectH}" rx="${RX}" class="pill"/>
    <rect x="${(rectX + 3).toFixed(1)}" y="3.5" width="${(rectW - 6).toFixed(1)}" height="${(rectH - 6).toFixed(1)}" rx="${RX - 3}" class="stitch"/>
    <rect x="${SEAT_X}" y="${SEAT_Y}" width="${SEAT}" height="${SEAT}" rx="${SEAT_RX}" class="seat"/>
    <rect x="${SEAT_X + 1.6}" y="${SEAT_Y + 1.6}" width="${SEAT - 3.2}" height="${SEAT - 3.2}" rx="${SEAT_RX - 1.5}" class="seat-in"/>
    <g transform="translate(${gx} ${gy}) scale(${scale})" class="glyph"><path fill-rule="evenodd" d="${s.glyph}"/></g>${
      s.iconOnly ? "" : `
    <text x="${NAME_X}" y="${NAME_Y}" class="name">${escapeXML(label)}</text>`}
  </g>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const s of SOCIALS) {
  const out = resolve(ASSETS, `social-${s.slug}.svg`);
  const svg = render(s);
  writeThemedPair(out, svg);
  console.log(`[socials] wrote ${out} (${svg.length} bytes)`);
}
