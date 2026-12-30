#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-card-en.svg and assets/cv-card-de.svg (written as dark/light pairs).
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

// Same custom cyberpunk glyph drawn inline on the profile site: chamfered
// dossier, biometric scan lens with reticle ticks, resume lines with a data
// node, and circuit pins on the right edge.
const GLYPH_PARTS = `
    <path class="sheet" d="M5.7 2.5H14.4L20 8.1V18.2L17.2 21.5H6L3 18.5V5.2Z"/>
    <circle class="ring" cx="8.1" cy="8.4" r="2.15"/>
    <circle class="dot" cx="8.1" cy="8.4" r="0.8"/>
    <path class="tick" d="M8.1 5.5v-.75M8.1 11.3v.75M5.15 8.4h-.75M11.05 8.4h.75"/>
    <path class="line" d="M11.9 7.4h4.9M11.9 10.2h3.2"/>
    <path class="line" d="M6.3 14.1h11.2M6.3 16.7h8.9"/>
    <path class="line" d="M6.3 19.2h5.9"/>
    <circle class="dot" cx="14.1" cy="19.2" r="0.85"/>
    <path class="tick" d="M20 12.2h1.35M20 15h1.35"/>
    <circle class="dot" cx="21.55" cy="12.2" r="0.5"/>
    <circle class="dot" cx="21.55" cy="15" r="0.5"/>
    <path class="scan" d="M6.2 5.2h11.4"/>`;

const CARDS = [
  {
    file: "cv-card-en",
    label: "English CV ↗",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
  },
  {
    file: "cv-card-de",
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
    .tile  { fill: ${panelD.fill}; fill-opacity: ${panelD.fillOpacity}; }
    .seat  { fill: ${aD}; fill-opacity: 0.14; }
    .sheet { fill: ${aD}; fill-opacity: 0.08; stroke: ${aD}; stroke-width: 1.45; stroke-linejoin: round; }
    .ring  { fill: none; stroke: ${aD}; stroke-width: 1.25; }
    .dot   { fill: ${aD}; }
    .line  { fill: none; stroke: ${aD}; stroke-width: 1.35; stroke-linecap: round; }
    .tick  { fill: none; stroke: ${aD}; stroke-width: 1.05; stroke-linecap: round; opacity: 0.72; }
    .scan  { fill: none; stroke: ${aD}; stroke-width: 1.1; stroke-linecap: round; opacity: 0; animation: cvScan 3.4s ease-in-out infinite; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvScan {
      0%, 8% { transform: translateY(0); opacity: 0; }
      18% { opacity: 0.55; }
      68% { opacity: 0.55; }
      86%, 100% { transform: translateY(11.4px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .scan { animation: none; opacity: 0; }
    }
    @media (prefers-color-scheme: light) {
      .tile  { fill: ${panelL.fill}; fill-opacity: ${panelL.fillOpacity}; }
      .wash  { display: none; }
      .seat  { fill: ${aL}; fill-opacity: 0.11; }
      .sheet { fill: ${aL}; fill-opacity: 0.08; stroke: ${aL}; }
      .ring  { stroke: ${aL}; }
      .dot   { fill: ${aL}; }
      .line  { stroke: ${aL}; }
      .tick  { stroke: ${aL}; }
      .scan  { stroke: ${aL}; }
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
