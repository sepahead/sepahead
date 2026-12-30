#!/usr/bin/env node
// scripts/socials.mjs
// Generates one self-contained SVG glyph tile per social channel:
// assets/social-glyph-<slug>.svg, plus a fading vertical rule between icons
// (assets/social-rule.svg).
// The row sits at the very top of the profile (just under the hero, above The
// pulse). Each icon is its own image so the README can wrap it in a clickable
// link to that profile — links inside an <img>-embedded SVG are NOT clickable on
// GitHub, but a wrapping <a> around the image is. The README places the
// channel's text link directly below each icon, also pointing to the profile.
//
// Design: borderless rounded glyph seats in the profile's terminal/card
// language, a per-platform accent that themes the seat and authentic monochrome
// brand glyph, and a faint accent wash in dark mode. Thin vertical rules fade
// at the top and bottom so the icons read as one row without boxed borders.
// Theme-adaptive (prefers-color-scheme), zero deps. Run: `node scripts/socials.mjs`.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PALETTE, escapeXML } from "./tokens.mjs";
import { SOCIALS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

// Square glyph-tile geometry. A 1px transparent margin keeps the soft tile
// inside the viewBox on every side.
const SIZE = 64;
const PAD = 1;
const SEAT = 44;                         // rounded square that holds the glyph
const SEAT_RX = 12;
const SEAT_X = (SIZE - SEAT) / 2;        // 10
const SEAT_Y = (SIZE - SEAT) / 2;        // 10
const GLYPH = 26;                        // 24×24 brand path, scaled to fit
const RX = 16;                           // tile corner radius (matches work cards)

// Divider geometry: a narrow vertical rule that spans the icon height.
const RULE_W = 21;
const RULE_H = 64;
const RULE_X = RULE_W / 2;

const [inkD, inkL] = PALETTE.ink;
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
    .tile  { fill: ${panelD.fill}; fill-opacity: ${panelD.fillOpacity}; }
    .seat  { fill: ${aD}; fill-opacity: 0.14; }
    .glyph { fill: ${aD}; }
    @media (prefers-color-scheme: light) {
      .tile  { fill: ${panelL.fill}; fill-opacity: ${panelL.fillOpacity}; }
      .wash  { display: none; }
      .seat  { fill: ${aL}; fill-opacity: 0.11; }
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

function renderRule() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${RULE_W} ${RULE_H}" width="${RULE_W}" height="${RULE_H}" role="presentation" aria-hidden="true">
  <defs>
    <linearGradient id="fadeDark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${RULE_H}">
      <stop offset="0" stop-color="${inkD}" stop-opacity="0"/>
      <stop offset="0.22" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="0.78" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="1" stop-color="${inkD}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeLight" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${RULE_H}">
      <stop offset="0" stop-color="${inkL}" stop-opacity="0"/>
      <stop offset="0.22" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="0.78" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="1" stop-color="${inkL}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .rule { stroke: url(#fadeDark); stroke-width: 1.2; stroke-linecap: round; }
    @media (prefers-color-scheme: light) {
      .rule { stroke: url(#fadeLight); }
    }
  </style>
  <line x1="${RULE_X}" y1="0" x2="${RULE_X}" y2="${RULE_H}" class="rule"/>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const s of SOCIALS) {
  const out = resolve(ASSETS, `social-glyph-${s.slug}.svg`);
  const svg = render(s);
  writeThemedPair(out, svg);
  console.log(`[socials] wrote ${out} (${svg.length} bytes)`);
}
const ruleOut = resolve(ASSETS, "social-rule.svg");
const ruleSvg = renderRule();
writeThemedPair(ruleOut, ruleSvg);
console.log(`[socials] wrote ${ruleOut} (${ruleSvg.length} bytes)`);
