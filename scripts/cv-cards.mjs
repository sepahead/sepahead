#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-sheet-en.svg and assets/cv-sheet-de.svg (written as dark/light pairs).
// Each card is one image (cyberpunk CV glyph above, edition label below) wrapped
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

// Same custom CV dossier drawn inline on the profile site: folded page, bold
// portrait, typed experience rows, scan beam, portrait ping and fold glint.
const GLYPH_PARTS = `
    <path class="cv-glyph-sheet" d="M6.8 1.9H14.9L20.1 7.1V19.3C20.1 20.8 18.9 22 17.4 22H6.8C5.3 22 4.1 20.8 4.1 19.3V4.6C4.1 3.1 5.3 1.9 6.8 1.9Z"/>
    <path class="cv-glyph-fold-fill" d="M14.9 1.9V7.1H20.1Z"/>
    <path class="cv-glyph-fold" d="M14.9 1.9V7.1H20.1"/>
    <circle class="cv-glyph-portrait" cx="9.2" cy="9.1" r="3.25"/>
    <circle class="cv-glyph-ping" cx="9.2" cy="9.1" r="3.25"/>
    <circle class="cv-glyph-figure" cx="9.2" cy="8.25" r="1.15"/>
    <path class="cv-glyph-figure" d="M7.55 11.65c0-1.25.75-2.05 1.65-2.05s1.65.8 1.65 2.05c-.5.2-1.05.3-1.65.3s-1.15-.1-1.65-.3Z"/>
    <path class="cv-glyph-line cv-glyph-strong cv-glyph-type" pathLength="1" style="animation-delay:.42s" d="M13.9 7.6H18.2"/>
    <path class="cv-glyph-line cv-glyph-dim cv-glyph-type" pathLength="1" style="animation-delay:.6s" d="M13.9 10H16.9"/>
    <path class="cv-glyph-line cv-glyph-dim cv-glyph-type" pathLength="1" style="animation-delay:.76s" d="M13.9 12.4H17.8"/>
    <path class="cv-glyph-divider cv-glyph-type" pathLength="1" style="animation-delay:.92s" d="M5.9 14.7H18.3"/>
    <circle class="cv-glyph-node cv-glyph-dot" style="animation-delay:1.05s" cx="6.8" cy="16.7" r="1.05"/>
    <path class="cv-glyph-line cv-glyph-strong cv-glyph-type" pathLength="1" style="animation-delay:1.05s" d="M8.9 16.7H18.2"/>
    <circle class="cv-glyph-node cv-glyph-node-dim cv-glyph-dot" style="animation-delay:1.22s" cx="6.8" cy="19.4" r=".85"/>
    <path class="cv-glyph-line cv-glyph-dim cv-glyph-type" pathLength="1" style="animation-delay:1.22s" d="M8.9 19.4H15.9"/>
    <path class="cv-glyph-scan-glow" d="M5.2 3.4H18.9"/>
    <path class="cv-glyph-scan" d="M5.2 3.4H18.9"/>`;

const CARDS = [
  {
    file: "cv-sheet-en",
    label: "English CV ↗",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
  },
  {
    file: "cv-sheet-de",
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
    .cv-glyph-sheet { fill: currentColor; fill-opacity: 0.1; stroke: currentColor; stroke-width: 1.65; stroke-linejoin: round; }
    .cv-glyph-fold-fill { fill: currentColor; fill-opacity: 0.34; animation: cvFold 4s ease-in-out infinite; }
    .cv-glyph-fold { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
    .cv-glyph-portrait { fill: currentColor; fill-opacity: 0.14; stroke: currentColor; stroke-width: 1.65; animation: cvPortraitPulse 4s ease-in-out infinite; }
    .cv-glyph-ping { fill: none; stroke: currentColor; stroke-width: 1.35; opacity: 0; transform-box: fill-box; transform-origin: center; animation: cvPing 4s ease-out infinite; }
    .cv-glyph-figure { fill: currentColor; }
    .cv-glyph-line { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; }
    .cv-glyph-strong { stroke-width: 2.1; }
    .cv-glyph-dim { stroke-opacity: 0.62; stroke-width: 1.7; }
    .cv-glyph-divider { fill: none; stroke: currentColor; stroke-width: 1.25; stroke-linecap: round; stroke-opacity: 0.38; }
    .cv-glyph-node { fill: currentColor; transform-box: fill-box; transform-origin: center; }
    .cv-glyph-node-dim { fill-opacity: 0.68; }
    .cv-glyph-type { stroke-dasharray: 1; stroke-dashoffset: 0; animation: cvType 4s linear infinite; }
    .cv-glyph-dot { animation: cvDot 4s ease-out infinite; }
    .cv-glyph-scan-glow { fill: none; stroke: currentColor; stroke-width: 4.6; stroke-linecap: round; opacity: 0; animation: cvBeamGlow 4s ease-in-out infinite; }
    .cv-glyph-scan { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; opacity: 0; animation: cvBeam 4s ease-in-out infinite; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvType {
      0% { stroke-dashoffset: 1; opacity: 0; }
      1% { opacity: 1; }
      13% { stroke-dashoffset: 0; opacity: 1; }
      92% { stroke-dashoffset: 0; opacity: 1; }
      93%, 100% { stroke-dashoffset: 1; opacity: 0; }
    }
    @keyframes cvDot {
      0% { transform: scale(0.2); opacity: 0; }
      1% { opacity: 1; }
      8% { transform: scale(1); opacity: 1; }
      92% { transform: scale(1); opacity: 1; }
      95%, 100% { transform: scale(0.2); opacity: 0; }
    }
    @keyframes cvBeam {
      0%, 4% { transform: translateY(0); opacity: 0; }
      10% { opacity: 1; }
      39% { transform: translateY(16.4px); opacity: 1; }
      46%, 100% { transform: translateY(16.4px); opacity: 0; }
    }
    @keyframes cvBeamGlow {
      0%, 4% { transform: translateY(0); opacity: 0; }
      10% { opacity: 0.28; }
      39% { transform: translateY(16.4px); opacity: 0.28; }
      46%, 100% { transform: translateY(16.4px); opacity: 0; }
    }
    @keyframes cvPing {
      0%, 55% { transform: scale(1); opacity: 0; }
      60% { opacity: 0.6; }
      88%, 100% { transform: scale(1.45); opacity: 0; }
    }
    @keyframes cvPortraitPulse {
      0%, 52%, 90%, 100% { fill-opacity: 0.14; }
      62% { fill-opacity: 0.28; }
    }
    @keyframes cvFold {
      0%, 3%, 16%, 100% { fill-opacity: 0.34; }
      9% { fill-opacity: 0.62; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cv-glyph-type, .cv-glyph-dot, .cv-glyph-scan, .cv-glyph-scan-glow,
      .cv-glyph-ping, .cv-glyph-fold-fill, .cv-glyph-portrait { animation: none; }
      .cv-glyph-type { stroke-dashoffset: 0; opacity: 1; }
      .cv-glyph-dot { transform: none; opacity: 1; }
      .cv-glyph-scan, .cv-glyph-scan-glow, .cv-glyph-ping { opacity: 0; }
      .cv-glyph-fold-fill { fill-opacity: 0.34; }
      .cv-glyph-portrait { fill-opacity: 0.14; }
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
