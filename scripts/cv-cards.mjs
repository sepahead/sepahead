#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-mark-en.svg and assets/cv-mark-de.svg (written as dark/light pairs).
// Each card is one image (Art Deco / Art Nouveau CV mark above, edition label below) wrapped
// in a clickable link to its PDF — GitHub strips inline SVG from READMEs, so the
// icon must ship as an image file. Same 108×80 geometry as the social cards.
// Zero deps. Run: `node scripts/cv-cards.mjs`.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PALETTE, escapeXML } from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const W = 108;
const H = 80;
const SEAT = 48;
const SEAT_RX = 12;
const SEAT_X = (W - SEAT) / 2;           // 30
const SEAT_Y = 2;
const GLYPH = 32;
const RX = 16;
const LABEL_Y = 71;
const LABEL_PX = 11;

const panelD = PALETTE.panel.dark;
const panelL = PALETTE.panel.light;
const LINK_D = "#58a6ff";
const LINK_L = "#0969da";

// Same CV mark drawn inline on the profile site: an Art Deco nib with sun
// rays, an Art Nouveau signature whip, and a cyberpunk scan and neon core.
const GLYPH_PARTS = `
    <path class="cv-glyph-ray cv-glyph-ray-a" d="M4.2 5.8L6.9 7.4"/>
    <path class="cv-glyph-ray cv-glyph-ray-b" d="M3.2 10.2l3.3-.5"/>
    <path class="cv-glyph-ray cv-glyph-ray-c" d="M19.8 5.8l-2.7 1.6"/>
    <path class="cv-glyph-ray cv-glyph-ray-d" d="M20.8 10.2l-3.3-.5"/>
    <path class="cv-glyph-nib" d="M12 21.2C9.6 16.2 7.4 11.5 7.6 8.2 7.8 5 9.8 3.1 12 3.1s4.2 1.9 4.4 5.1c.2 3.3-2 8-4.4 13Z"/>
    <circle class="cv-glyph-hole" cx="12" cy="7.3" r="1.35"/>
    <circle class="cv-glyph-ping" cx="12" cy="7.3" r="1.35"/>
    <circle class="cv-glyph-core" cx="12" cy="7.3" r=".62"/>
    <path class="cv-glyph-slit cv-glyph-draw" pathLength="1" style="animation-delay:.3s" d="M12 8.65V20.1"/>
    <path class="cv-glyph-whip cv-glyph-draw" pathLength="1" style="animation-delay:.72s" d="M12 21.2c0 1.5 2.6 1.8 3.9.8 1-.8.5-2-.6-1.7-.7.2-.8 1.1-.1 1.4"/>
    <path class="cv-glyph-scan-glow" d="M9 4.4H15"/>
    <path class="cv-glyph-scan" d="M9 4.4H15"/>`;

const CARDS = [
  {
    file: "cv-mark-en",
    label: "English CV ↗",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
  },
  {
    file: "cv-mark-de",
    label: "Lebenslauf ↗",
    title: "Sepehr Mahmoudian — Deutscher Lebenslauf (PDF)",
    accent: ["#a78bfa", "#6d28d9"],
  },
];

function render(card) {
  const [aD, aL] = card.accent;
  const scale = (GLYPH / 24).toFixed(4);
  const gx = SEAT_X + (SEAT - GLYPH) / 2;
  const gy = SEAT_Y + (SEAT - GLYPH) / 2;
  const rectSize = SEAT + 2;
  const tileX = SEAT_X - 1;
  const tileY = SEAT_Y - 1;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(card.title)}">
  <title>${escapeXML(card.title)}</title>
  <defs>
    <radialGradient id="wash" cx="50%" cy="30%" r="85%">
      <stop offset="0" stop-color="${aD}" stop-opacity="0.24"/>
      <stop offset="70%" stop-color="${aD}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
    .badge-group { color: ${aD}; }
    .tile  { fill: ${panelD.fill}; fill-opacity: ${panelD.fillOpacity}; }
    .seat  { fill: currentColor; fill-opacity: 0.14; }
    .cv-glyph-nib { fill: currentColor; fill-opacity: 0.13; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; animation: cvNib 4s ease-in-out infinite; }
    .cv-glyph-ray { fill: none; stroke: currentColor; stroke-width: 1.25; stroke-linecap: round; opacity: 0.6; animation: cvRay 4s ease-in-out infinite; }
    .cv-glyph-ray-a { animation-delay: 0s; }
    .cv-glyph-ray-b { animation-delay: 0.1s; }
    .cv-glyph-ray-c { animation-delay: 0.2s; }
    .cv-glyph-ray-d { animation-delay: 0.3s; }
    .cv-glyph-hole { fill: currentColor; fill-opacity: 0.16; stroke: currentColor; stroke-width: 1.45; }
    .cv-glyph-core { fill: currentColor; transform-box: fill-box; transform-origin: center; animation: cvCore 4s ease-in-out infinite; }
    .cv-glyph-ping { fill: none; stroke: currentColor; stroke-width: 1.25; opacity: 0; transform-box: fill-box; transform-origin: center; animation: cvPing 4s ease-out infinite; }
    .cv-glyph-slit { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; }
    .cv-glyph-whip { fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; }
    .cv-glyph-draw { stroke-dasharray: 1; stroke-dashoffset: 0; animation: cvDraw 4s linear infinite; }
    .cv-glyph-scan-glow { fill: none; stroke: currentColor; stroke-width: 3.8; stroke-linecap: round; opacity: 0; animation: cvBeamGlow 4s ease-in-out infinite; }
    .cv-glyph-scan { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; opacity: 0; animation: cvBeam 4s ease-in-out infinite; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvDraw {
      0% { stroke-dashoffset: 1; opacity: 0; }
      1% { opacity: 1; }
      13% { stroke-dashoffset: 0; opacity: 1; }
      92% { stroke-dashoffset: 0; opacity: 1; }
      93%, 100% { stroke-dashoffset: 1; opacity: 0; }
    }
    @keyframes cvNib {
      0%, 38%, 100% { fill-opacity: 0.13; }
      54% { fill-opacity: 0.22; }
      68% { fill-opacity: 0.13; }
    }
    @keyframes cvCore {
      0%, 40%, 100% { transform: scale(1); opacity: 1; }
      52% { transform: scale(1.4); opacity: 0.65; }
      64% { transform: scale(1); opacity: 1; }
    }
    @keyframes cvRay {
      0%, 100% { opacity: 0.6; }
      6% { opacity: 0.3; }
      16% { opacity: 0.95; }
      30% { opacity: 0.6; }
    }
    @keyframes cvBeam {
      0%, 4% { transform: translateY(0); opacity: 0; }
      10% { opacity: 1; }
      39% { transform: translateY(13.6px); opacity: 1; }
      46%, 100% { transform: translateY(13.6px); opacity: 0; }
    }
    @keyframes cvBeamGlow {
      0%, 4% { transform: translateY(0); opacity: 0; }
      10% { opacity: 0.26; }
      39% { transform: translateY(13.6px); opacity: 0.26; }
      46%, 100% { transform: translateY(13.6px); opacity: 0; }
    }
    @keyframes cvPing {
      0%, 55% { transform: scale(1); opacity: 0; }
      60% { opacity: 0.65; }
      88%, 100% { transform: scale(2.1); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cv-glyph-nib, .cv-glyph-ray, .cv-glyph-core, .cv-glyph-ping, .cv-glyph-draw,
      .cv-glyph-scan, .cv-glyph-scan-glow { animation: none; }
      .cv-glyph-draw { stroke-dashoffset: 0; opacity: 1; }
      .cv-glyph-core { transform: none; opacity: 1; }
      .cv-glyph-ping, .cv-glyph-scan, .cv-glyph-scan-glow { opacity: 0; }
      .cv-glyph-nib { fill-opacity: 0.13; }
      .cv-glyph-ray { opacity: 0.6; }
    }
    @media (prefers-color-scheme: light) {
      .badge-group { color: ${aL}; }
      .tile  { fill: ${panelL.fill}; fill-opacity: ${panelL.fillOpacity}; }
      .wash  { display: none; }
      .seat  { fill-opacity: 0.11; }
      .name  { fill: ${LINK_L}; }
    }
  </style>
  <g class="badge-group">
    <rect x="${tileX}" y="${tileY}" width="${rectSize}" height="${rectSize}" rx="${RX}" class="tile"/>
    <rect x="${tileX}" y="${tileY}" width="${rectSize}" height="${rectSize}" rx="${RX}" fill="url(#wash)" class="wash"/>
    <rect x="${SEAT_X}" y="${SEAT_Y}" width="${SEAT}" height="${SEAT}" rx="${SEAT_RX}" class="seat"/>
    <g transform="translate(${gx} ${gy}) scale(${scale})">${GLYPH_PARTS}
    </g>
    <text x="${W / 2}" y="${LABEL_Y}" text-anchor="middle" class="name">${escapeXML(card.label)}</text>
  </g>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const card of CARDS) {
  const out = resolve(ASSETS, `${card.file}.svg`);
  const svg = render(card);
  writeThemedPair(out, svg);
  console.log(`[cv-cards] wrote ${out} (${svg.length} bytes)`);
}
