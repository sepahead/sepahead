#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-dossier-en.svg and assets/cv-dossier-de.svg (written as dark/light pairs).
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
const GLYPH = 30;
const RX = 16;
const LABEL_Y = 71;
const LABEL_PX = 11;

const panelD = PALETTE.panel.dark;
const panelL = PALETTE.panel.light;
const LINK_D = "#58a6ff";
const LINK_L = "#0969da";

// Same custom cyberpunk CV dossier drawn inline on the profile site: folded
// corner, ID portrait with scan beam and glow, data rows, experience timeline,
// circuit pins, and HUD corner brackets.
const GLYPH_PARTS = `
    <path class="cv-glyph-sheet" d="M5.6 1.8H14.6L20.8 8V17.9L17.4 21.9H6.1L2.8 18.6V4.8Z"/>
    <path class="cv-glyph-fold-fill" d="M14.6 1.8V8H20.8Z"/>
    <path class="cv-glyph-fold" d="M14.6 1.8V8H20.8"/>
    <rect class="cv-glyph-portrait" x="5.2" y="6.1" width="5.8" height="6.9" rx="1.2"/>
    <circle class="cv-glyph-figure" cx="8.1" cy="8.35" r="1.35"/>
    <path class="cv-glyph-figure" d="M5.65 12.15c.35-1.35 1.25-2.05 2.45-2.05s2.1.7 2.45 2.05Z"/>
    <path class="cv-glyph-line cv-glyph-strong" d="M12.9 6.9h4.4"/>
    <path class="cv-glyph-line cv-glyph-dim" d="M12.9 9.1h3.2"/>
    <path class="cv-glyph-line cv-glyph-dim" d="M12.9 11.3h3.9"/>
    <path class="cv-glyph-divider" d="M5.3 14.1h12.7"/>
    <path class="cv-glyph-spine" d="M6.55 16.6v1.5"/>
    <circle class="cv-glyph-node" cx="6.55" cy="15.45" r="1.05"/>
    <circle class="cv-glyph-node cv-glyph-node-dim" cx="6.55" cy="19.15" r=".85"/>
    <path class="cv-glyph-line cv-glyph-strong" d="M9.1 15.55h7.9"/>
    <path class="cv-glyph-line cv-glyph-dim" d="M9.1 19.05h6.1"/>
    <path class="cv-glyph-pin" d="M20.8 12.4h1.3M20.8 15.3h1.3"/>
    <circle class="cv-glyph-pin-dot" cx="22.35" cy="12.4" r=".58"/>
    <circle class="cv-glyph-pin-dot" cx="22.35" cy="15.3" r=".58"/>
    <path class="cv-glyph-hud" d="M1.1 4.2V1.1H4.2M19.8 22.9H22.9V19.8"/>
    <path class="cv-glyph-scan-glow" d="M3.8 5.2h17"/>
    <path class="cv-glyph-scan" d="M3.8 5.2h17"/>`;

const CARDS = [
  {
    file: "cv-dossier-en",
    label: "English CV ↗",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
  },
  {
    file: "cv-dossier-de",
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
    .cv-glyph-sheet { fill: currentColor; fill-opacity: 0.09; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; }
    .cv-glyph-fold-fill { fill: currentColor; fill-opacity: 0.22; }
    .cv-glyph-fold { fill: none; stroke: currentColor; stroke-width: 1.2; stroke-linejoin: round; opacity: 0.85; }
    .cv-glyph-portrait { fill: currentColor; fill-opacity: 0.06; stroke: currentColor; stroke-width: 1.15; }
    .cv-glyph-figure { fill: currentColor; }
    .cv-glyph-line { fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; }
    .cv-glyph-strong { stroke-width: 1.55; }
    .cv-glyph-dim { opacity: 0.65; stroke-width: 1.2; }
    .cv-glyph-divider { fill: none; stroke: currentColor; stroke-width: 1; stroke-linecap: round; opacity: 0.35; }
    .cv-glyph-spine { fill: none; stroke: currentColor; stroke-width: 1.1; stroke-linecap: round; opacity: 0.5; }
    .cv-glyph-node { fill: currentColor; }
    .cv-glyph-node-dim { opacity: 0.7; }
    .cv-glyph-pin { fill: none; stroke: currentColor; stroke-width: 1.05; stroke-linecap: round; opacity: 0.75; }
    .cv-glyph-pin-dot { fill: currentColor; }
    .cv-glyph-hud { fill: none; stroke: currentColor; stroke-width: 0.95; stroke-linecap: round; opacity: 0.42; }
    .cv-glyph-scan-glow { fill: none; stroke: currentColor; stroke-width: 3.4; stroke-linecap: round; opacity: 0; animation: cvScanGlow 3.6s ease-in-out infinite; }
    .cv-glyph-scan { fill: none; stroke: currentColor; stroke-width: 1.25; stroke-linecap: round; opacity: 0; animation: cvScan 3.6s ease-in-out infinite; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvScan {
      0%, 8% { transform: translateY(0); opacity: 0; }
      16% { opacity: 0.85; }
      68% { opacity: 0.85; }
      86%, 100% { transform: translateY(13.6px); opacity: 0; }
    }
    @keyframes cvScanGlow {
      0%, 8% { transform: translateY(0); opacity: 0; }
      16% { opacity: 0.16; }
      68% { opacity: 0.16; }
      86%, 100% { transform: translateY(13.6px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cv-glyph-scan, .cv-glyph-scan-glow { animation: none; opacity: 0; }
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
