#!/usr/bin/env node
// scripts/socials.mjs
// Generates one self-contained SVG card per social channel:
// assets/social-card-<slug>.svg, plus a fading vertical rule between icons
// (assets/social-sep.svg).
// The row sits at the very top of the profile (just under the hero, above The
// pulse). Each channel is one image (glyph above, channel text below) so the
// README can wrap it in a clickable link to that profile — links inside an
// <img>-embedded SVG are NOT clickable on GitHub, but a wrapping <a> around the
// image is, and no HTML table (and no table borders) is needed.
//
// Design: borderless rounded glyph seats in the profile's terminal/card
// language, a per-platform accent that themes the seat and authentic monochrome
// brand glyph, a faint accent wash in dark mode, and a link-coloured label under
// the glyph. Thin vertical rules fade at the top and bottom so only the
// separators between icons stay visible. Theme-adaptive
// (prefers-color-scheme), zero deps. Run: `node scripts/socials.mjs`.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PALETTE, escapeXML } from "./tokens.mjs";
import { SOCIALS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

// Channel card geometry: glyph tile on top, label underneath. A 1px margin
// keeps the soft tile inside the viewBox on every side.
const W = 108;
const H = 80;
const SEAT = 48;                         // rounded square that holds the glyph
const SEAT_RX = 12;
const SEAT_X = (W - SEAT) / 2;           // 30
const SEAT_Y = 2;
const GLYPH = 28;                        // 24×24 brand path, scaled to fit
const RX = 16;                           // tile corner radius (matches work cards)
const LABEL_Y = 71;
const LABEL_PX = 11;

// Divider geometry: a narrow vertical rule that sits between the icon cards.
const RULE_W = 18;
const RULE_H = H;
const RULE_X = RULE_W / 2;

const [inkD, inkL] = PALETTE.ink;
const panelD = PALETTE.panel.dark;
const panelL = PALETTE.panel.light;
const LINK_D = "#58a6ff";
const LINK_L = "#0969da";

function render(s) {
  const [aD, aL] = s.accent;
  const scale = (GLYPH / 24).toFixed(4);
  const gx = SEAT_X + (SEAT - GLYPH) / 2;
  const gy = SEAT_Y + (SEAT - GLYPH) / 2;
  const rectSize = SEAT + 2;
  const tileX = SEAT_X - 1;
  const tileY = SEAT_Y - 1;
  const aria = `${s.name} — ${s.handle}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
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
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @media (prefers-color-scheme: light) {
      .tile  { fill: ${panelL.fill}; fill-opacity: ${panelL.fillOpacity}; }
      .wash  { display: none; }
      .seat  { fill: ${aL}; fill-opacity: 0.11; }
      .glyph { fill: ${aL}; }
      .name  { fill: ${LINK_L}; }
    }
  </style>
  <g class="badge-group">
    <rect x="${tileX}" y="${tileY}" width="${rectSize}" height="${rectSize}" rx="${RX}" class="tile"/>
    <rect x="${tileX}" y="${tileY}" width="${rectSize}" height="${rectSize}" rx="${RX}" fill="url(#wash)" class="wash"/>
    <rect x="${SEAT_X}" y="${SEAT_Y}" width="${SEAT}" height="${SEAT}" rx="${SEAT_RX}" class="seat"/>
    <g transform="translate(${gx} ${gy}) scale(${scale})" class="glyph"><path fill-rule="evenodd" d="${s.glyph}"/></g>
    <text x="${W / 2}" y="${LABEL_Y}" text-anchor="middle" class="name">${escapeXML(s.name)}</text>
  </g>
</svg>
`;
}

function renderRule() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${RULE_W} ${RULE_H}" width="${RULE_W}" height="${RULE_H}" role="presentation" aria-hidden="true">
  <defs>
    <linearGradient id="fadeDark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${RULE_H}">
      <stop offset="0" stop-color="${inkD}" stop-opacity="0"/>
      <stop offset="0.12" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="0.60" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="0.72" stop-color="${inkD}" stop-opacity="0"/>
      <stop offset="1" stop-color="${inkD}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeLight" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${RULE_H}">
      <stop offset="0" stop-color="${inkL}" stop-opacity="0"/>
      <stop offset="0.12" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="0.60" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="0.72" stop-color="${inkL}" stop-opacity="0"/>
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
  const out = resolve(ASSETS, `social-card-${s.slug}.svg`);
  const svg = render(s);
  writeThemedPair(out, svg);
  console.log(`[socials] wrote ${out} (${svg.length} bytes)`);
}
const ruleOut = resolve(ASSETS, "social-sep.svg");
const ruleSvg = renderRule();
writeThemedPair(ruleOut, ruleSvg);
console.log(`[socials] wrote ${ruleOut} (${ruleSvg.length} bytes)`);
