#!/usr/bin/env node
// scripts/socials.mjs
// Generates one self-contained SVG icon tile per social channel:
// assets/social-tile-<slug>.svg.
// The row sits at the very top of the profile (just under the hero, above The
// pulse). Each icon is its own image so the README can wrap it in a clickable
// link to that profile — links inside an <img>-embedded SVG are NOT clickable on
// GitHub, but a wrapping <a> around the image is. The README places the
// channel's text link directly below each icon, also pointing to the profile.
//
// Design: the same terminal/card language as the rest of the profile — a rounded
// square tile (the .panel grammar), a per-platform accent that themes the icon
// seat and authentic monochrome brand glyph, and a faint accent wash in dark
// mode. Theme-adaptive (prefers-color-scheme), zero deps.
// Run: `node scripts/socials.mjs`.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PALETTE, escapeXML } from "./tokens.mjs";
import { SOCIALS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

// Square icon-tile geometry. A 1px transparent margin keeps the tile stroke
// inside the viewBox on every side.
const SIZE = 64;
const PAD = 1;
const SEAT = 44;                         // rounded square that holds the glyph
const SEAT_RX = 12;
const SEAT_X = (SIZE - SEAT) / 2;        // 10
const SEAT_Y = (SIZE - SEAT) / 2;        // 10
const GLYPH = 26;                        // 24×24 brand path, scaled to fit
const RX = 16;                           // tile corner radius (matches work cards)

const panelD = PALETTE.panel.dark;
const panelL = PALETTE.panel.light;

function render(s) {
  const [aD, aL] = s.accent;
  const scale = (GLYPH / 24).toFixed(4);
  const gx = SEAT_X + (SEAT - GLYPH) / 2;
  const gy = SEAT_Y + (SEAT - GLYPH) / 2;
  const rect = PAD + 0.5;
  const rectSize = SIZE - 2 * rect;
  const aria = `${s.name} — ${s.handle}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" role="img" aria-label="${escapeXML(aria)}">
  <title>${escapeXML(aria)}</title>
  <defs>
    <radialGradient id="wash" cx="50%" cy="30%" r="85%">
      <stop offset="0" stop-color="${aD}" stop-opacity="0.22"/>
      <stop offset="70%" stop-color="${aD}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
    .tile  { fill: ${panelD.fill}; fill-opacity: ${panelD.fillOpacity}; stroke: ${panelD.stroke}; stroke-opacity: ${panelD.strokeOpacity}; stroke-width: 1; }
    .seat  { fill: ${aD}; fill-opacity: 0.16; stroke: ${aD}; stroke-opacity: 0.9; stroke-width: 1.5; }
    .glyph { fill: ${aD}; }
    @media (prefers-color-scheme: light) {
      .tile  { fill: ${panelL.fill}; fill-opacity: ${panelL.fillOpacity}; stroke: ${panelL.stroke}; stroke-opacity: ${panelL.strokeOpacity}; }
      .wash  { display: none; }
      .seat  { fill: ${aL}; fill-opacity: 0.12; stroke: ${aL}; }
      .glyph { fill: ${aL}; }
    }
  </style>
  <g class="badge-group">
    <rect x="${rect}" y="${rect}" width="${rectSize}" height="${rectSize}" rx="${RX}" class="tile"/>
    <rect x="${rect}" y="${rect}" width="${rectSize}" height="${rectSize}" rx="${RX}" fill="url(#wash)" class="wash"/>
    <rect x="${SEAT_X}" y="${SEAT_Y}" width="${SEAT}" height="${SEAT}" rx="${SEAT_RX}" class="seat"/>
    <g transform="translate(${gx} ${gy}) scale(${scale})" class="glyph"><path fill-rule="evenodd" d="${s.glyph}"/></g>
  </g>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const s of SOCIALS) {
  const out = resolve(ASSETS, `social-tile-${s.slug}.svg`);
  const svg = render(s);
  writeThemedPair(out, svg);
  console.log(`[socials] wrote ${out} (${svg.length} bytes)`);
}
