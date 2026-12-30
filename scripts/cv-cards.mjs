#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-fold-en.svg and assets/cv-fold-de.svg (written as dark/light pairs).
// Each card is one image (an opened foldable phone above, edition label below) wrapped
// in a clickable link to its PDF — GitHub strips inline SVG from READMEs, so the
// icon must ship as an image file. 162×120 cards (1.5× the social cards).
// Also writes the matching fading separators: cv-rule-v-* (vertical, between the
// two CV cards) and cv-rule-h-* (horizontal, under the social strip above the CVs).
// Zero deps. Run: `node scripts/cv-cards.mjs`.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PALETTE, escapeXML } from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const W = 162;
const H = 120;
const SEAT = 72;
const SEAT_RX = 18;
const SEAT_X = (W - SEAT) / 2;           // 45
const SEAT_Y = 3;
const GLYPH = 52;
const RX = 24;
const LABEL_Y = 107;
const LABEL_PX = 16;

// Separator geometry: vertical rule between the two CV cards (H matches the
// cards) and a horizontal rule under the social strip above them (W matches
// the 6 social cards + 5 vertical separators = 738).
const SEP_W = 27;
const SEP_H = H;
const SEP_H_W = 6 * 108 + 5 * 18;         // 738
const SEP_H_H = 18;

const panelD = PALETTE.panel.dark;
const panelL = PALETTE.panel.light;
const LINK_D = "#58a6ff";
const LINK_L = "#0969da";
const [inkD, inkL] = PALETTE.ink;

// Same CV mark drawn inline on the profile site, redrawn as an opened foldable
// phone: two displays around a center crease and hinge caps, a mini CV page on
// the left half, and the EN / DE edition mark on the right half. Scan line,
// text flicker and status light animate on a 4s loop.
const glyphParts = (mark) => `
    <rect class="cv-fold-hinge" x="11.25" y="3" width="1.5" height="0.85" rx="0.42"/>
    <rect class="cv-fold-hinge" x="11.25" y="20.05" width="1.5" height="0.85" rx="0.42"/>
    <path class="cv-fold-body" d="M3.3 3.7H10.6Q12 3.7 12 4.25Q12 3.7 13.4 3.7H20.7Q22.8 3.7 22.8 5.8V18.2Q22.8 20.3 20.7 20.3H13.4Q12 20.3 12 19.75Q12 20.3 10.6 20.3H3.3Q1.2 20.3 1.2 18.2V5.8Q1.2 3.7 3.3 3.7Z"/>
    <rect class="cv-fold-page" x="2.35" y="5.25" width="8.9" height="13.5" rx="1"/>
    <rect class="cv-fold-display" x="12.75" y="5.25" width="8.9" height="13.5" rx="1"/>
    <path class="cv-fold-crease" d="M12 4.75V19.25"/>
    <rect class="cv-fold-frame" x="4.6" y="7.3" width="4.4" height="5.2" rx="0.7"/>
    <circle class="cv-fold-frame" cx="6.8" cy="9.45" r="0.95"/>
    <path class="cv-fold-frame" d="M5.15 11.85Q5.6 10.55 6.8 10.55Q8 10.55 8.45 11.85"/>
    <path class="cv-fold-lines" d="M4.3 14.55H9.7M4.3 16H8.5M4.3 17.45H7.1"/>
    <path class="cv-fold-hud" d="M14.2 7.2V6.5H15M20.2 16.8V17.5H19.4"/>
    <text class="cv-fold-text" x="17.2" y="13" text-anchor="middle">${mark}</text>
    <path class="cv-fold-bar" d="M15.2 14.15H19.2"/>
    <circle class="cv-fold-led" cx="20.55" cy="6.35" r="0.32"/>
    <path class="cv-fold-beam-glow" d="M2.75 6.1H21.25"/>
    <path class="cv-fold-beam" d="M2.75 6.1H21.25"/>`;

const CARDS = [
  {
    file: "cv-fold-en",
    mark: "EN",
    label: "English CV",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
  },
  {
    file: "cv-fold-de",
    mark: "DE",
    label: "Lebenslauf",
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
    .cv-fold-body { fill: currentColor; fill-opacity: 0.08; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
    .cv-fold-hinge { fill: currentColor; opacity: 0.6; }
    .cv-fold-page { fill: currentColor; fill-opacity: 0.12; stroke: currentColor; stroke-width: 1.1; }
    .cv-fold-display { fill: currentColor; fill-opacity: 0.2; stroke: currentColor; stroke-width: 1.15; animation: cvScreen 4s ease-in-out infinite; }
    .cv-fold-crease { fill: none; stroke: currentColor; stroke-width: 0.9; stroke-linecap: round; stroke-dasharray: 1.1 1; opacity: 0.5; }
    .cv-fold-frame { fill: none; stroke: currentColor; stroke-width: 0.85; stroke-linejoin: round; stroke-linecap: round; opacity: 0.85; }
    .cv-fold-lines { fill: none; stroke: currentColor; stroke-width: 0.7; stroke-linecap: round; opacity: 0.5; }
    .cv-fold-hud { fill: none; stroke: currentColor; stroke-width: 0.85; stroke-linecap: round; opacity: 0.85; animation: cvHud 4s ease-in-out infinite; }
    .cv-fold-text { fill: currentColor; font: 800 6px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: 0.18px; animation: cvText 4s linear infinite; }
    .cv-fold-bar { fill: none; stroke: currentColor; stroke-width: 1.05; stroke-linecap: round; opacity: 0.75; }
    .cv-fold-led { fill: currentColor; animation: cvLed 4s ease-in-out infinite; }
    .cv-fold-beam-glow { fill: none; stroke: currentColor; stroke-width: 3.4; stroke-linecap: round; opacity: 0; animation: cvScanGlow 4s ease-in-out infinite; }
    .cv-fold-beam { fill: none; stroke: currentColor; stroke-width: 1.25; stroke-linecap: round; opacity: 0; animation: cvScan 4s ease-in-out infinite; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvScan {
      0%, 4% { transform: translateY(0); opacity: 0; }
      10% { opacity: 0.95; }
      34% { transform: translateY(11.6px); opacity: 0.95; }
      42%, 100% { transform: translateY(11.6px); opacity: 0; }
    }
    @keyframes cvScanGlow {
      0%, 4% { transform: translateY(0); opacity: 0; }
      10% { opacity: 0.24; }
      34% { transform: translateY(11.6px); opacity: 0.24; }
      42%, 100% { transform: translateY(11.6px); opacity: 0; }
    }
    @keyframes cvText {
      0%, 100% { opacity: 1; }
      5% { opacity: 0.55; }
      6.5% { opacity: 1; }
      8% { opacity: 0.72; }
      9.5% { opacity: 1; }
      46% { opacity: 1; }
      47.5% { opacity: 0.5; }
      49% { opacity: 1; }
    }
    @keyframes cvScreen {
      0%, 42%, 100% { fill-opacity: 0.2; }
      55% { fill-opacity: 0.31; }
      68% { fill-opacity: 0.2; }
    }
    @keyframes cvHud {
      0%, 40%, 100% { opacity: 0.85; }
      52% { opacity: 0.35; }
      64% { opacity: 0.85; }
    }
    @keyframes cvLed {
      0%, 44%, 100% { opacity: 1; }
      48%, 56% { opacity: 0.2; }
      60% { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cv-fold-display, .cv-fold-hud, .cv-fold-text, .cv-fold-led,
      .cv-fold-beam, .cv-fold-beam-glow { animation: none; }
      .cv-fold-display { fill-opacity: 0.2; }
      .cv-fold-hud { opacity: 0.85; }
      .cv-fold-text { opacity: 1; }
      .cv-fold-led { opacity: 1; }
      .cv-fold-beam, .cv-fold-beam-glow { opacity: 0; }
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
    <g transform="translate(${gx} ${gy}) scale(${scale})">${glyphParts(card.mark)}
    </g>
    <text x="${W / 2}" y="${LABEL_Y}" text-anchor="middle" class="name">${escapeXML(card.label)}</text>
  </g>
</svg>
`;
}

function renderSepV() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SEP_W} ${SEP_H}" width="${SEP_W}" height="${SEP_H}" role="presentation" aria-hidden="true">
  <defs>
    <linearGradient id="fadeDark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${SEP_H}">
      <stop offset="0" stop-color="${inkD}" stop-opacity="0"/>
      <stop offset="0.12" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="0.60" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="0.72" stop-color="${inkD}" stop-opacity="0"/>
      <stop offset="1" stop-color="${inkD}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeLight" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${SEP_H}">
      <stop offset="0" stop-color="${inkL}" stop-opacity="0"/>
      <stop offset="0.12" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="0.60" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="0.72" stop-color="${inkL}" stop-opacity="0"/>
      <stop offset="1" stop-color="${inkL}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .rule { stroke: url(#fadeDark); stroke-width: 1.6; stroke-linecap: round; }
    @media (prefers-color-scheme: light) {
      .rule { stroke: url(#fadeLight); }
    }
  </style>
  <line x1="${SEP_W / 2}" y1="0" x2="${SEP_W / 2}" y2="${SEP_H}" class="rule"/>
</svg>
`;
}

function renderSepH() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SEP_H_W} ${SEP_H_H}" width="${SEP_H_W}" height="${SEP_H_H}" role="presentation" aria-hidden="true">
  <defs>
    <linearGradient id="fadeDark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${SEP_H_W}" y2="0">
      <stop offset="0" stop-color="${inkD}" stop-opacity="0"/>
      <stop offset="0.10" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="0.90" stop-color="${inkD}" stop-opacity="0.24"/>
      <stop offset="1" stop-color="${inkD}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeLight" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${SEP_H_W}" y2="0">
      <stop offset="0" stop-color="${inkL}" stop-opacity="0"/>
      <stop offset="0.10" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="0.90" stop-color="${inkL}" stop-opacity="0.2"/>
      <stop offset="1" stop-color="${inkL}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .rule { stroke: url(#fadeDark); stroke-width: 1.3; stroke-linecap: round; }
    @media (prefers-color-scheme: light) {
      .rule { stroke: url(#fadeLight); }
    }
  </style>
  <line x1="0" y1="${SEP_H_H / 2}" x2="${SEP_H_W}" y2="${SEP_H_H / 2}" class="rule"/>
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
const sepV = resolve(ASSETS, "cv-rule-v.svg");
writeThemedPair(sepV, renderSepV());
console.log(`[cv-cards] wrote ${sepV}`);
const sepH = resolve(ASSETS, "cv-rule-h.svg");
writeThemedPair(sepH, renderSepH());
console.log(`[cv-cards] wrote ${sepH}`);
