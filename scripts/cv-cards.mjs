#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-holo-en.svg and assets/cv-holo-de.svg (written as dark/light pairs).
// Each card is one image (a solid metal-rimmed CV medallion above the edition
// label) wrapped in a clickable link to its PDF — GitHub strips inline SVG from
// READMEs, so the icon must ship as an image file. 162×120 cards (1.5× the
// social cards).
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
const SEAT_X = (W - SEAT) / 2;           // 45
const SEAT_Y = 3;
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

// The CV mark is a neon CV medallion: a brushed gunmetal rim, dark accent
// seat with scanlines, and a glowing paper dossier with a folded corner, solid
// portrait and text blocks, ribbon and gold verification seal. HUD ticks and
// accent rings frame the rim; a slow paper sheen and scan line sweep across
// the medallion, and the HUD ring rotates slowly. Reduced motion keeps it
// still. Drawn in its own 180×180 coordinate space and scaled into the 72px
// seat.
const glyphParts = (card) => {
  const [aD] = card.accent;
  const [seatTop, seatMid, seatLow] = card.seat;
  const [ribTop, ribLow] = card.ribbon;
  return `
    <defs>
      <radialGradient id="cvSeat" cx="36%" cy="28%" r="82%">
        <stop offset="0" stop-color="${seatTop}"/>
        <stop offset="0.52" stop-color="${seatMid}"/>
        <stop offset="1" stop-color="${seatLow}"/>
      </radialGradient>
      <linearGradient id="cvRim" x1="34" y1="24" x2="146" y2="157" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#314753"/>
        <stop offset="0.16" stop-color="#bac9cf"/>
        <stop offset="0.34" stop-color="#5c7a86"/>
        <stop offset="0.52" stop-color="#243b47"/>
        <stop offset="0.7" stop-color="#7d959b"/>
        <stop offset="0.86" stop-color="#344b57"/>
        <stop offset="1" stop-color="#839491"/>
      </linearGradient>
      <linearGradient id="cvBack" x1="64" y1="47" x2="136" y2="140" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${card.deep}"/>
        <stop offset="1" stop-color="${seatMid}"/>
      </linearGradient>
      <linearGradient id="cvPaper" x1="58" y1="42" x2="130" y2="139" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fdfbf4"/>
        <stop offset="0.58" stop-color="#ebe5d7"/>
        <stop offset="1" stop-color="#c2caca"/>
      </linearGradient>
      <linearGradient id="cvFold" x1="108" y1="42" x2="130" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#e6e1d4"/>
        <stop offset="1" stop-color="#a9b4b9"/>
      </linearGradient>
      <linearGradient id="cvPhoto" x1="67" y1="59" x2="91" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${aD}"/>
        <stop offset="1" stop-color="${card.deep}"/>
      </linearGradient>
      <linearGradient id="cvRibbon" x1="104" y1="121" x2="124" y2="139" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${ribTop}"/>
        <stop offset="1" stop-color="${ribLow}"/>
      </linearGradient>
      <radialGradient id="cvSeal" cx="35%" cy="28%" r="78%">
        <stop offset="0" stop-color="#fff5c8"/>
        <stop offset="0.46" stop-color="#e4ba5c"/>
        <stop offset="1" stop-color="#9a681f"/>
      </radialGradient>
      <radialGradient id="cvHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${aD}" stop-opacity="0.34"/>
        <stop offset="0.64" stop-color="${aD}" stop-opacity="0.14"/>
        <stop offset="1" stop-color="${aD}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="cvScanlines" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="1.6" fill="${aD}" fill-opacity="0.22"/>
      </pattern>
      <linearGradient id="cvSheen" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${aD}" stop-opacity="0"/>
        <stop offset="0.5" stop-color="${aD}" stop-opacity="0.95"/>
        <stop offset="1" stop-color="${aD}" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="cvPaperClip">
        <path d="M64 42H108L130 64V132Q130 138 124 138H64Q58 138 58 132V48Q58 42 64 42Z"/>
      </clipPath>
      <clipPath id="cvOuterClip">
        <circle cx="90" cy="90" r="81.5"/>
      </clipPath>
    </defs>
    <g id="cv-medallion">
      <circle class="cv-halo" cx="90" cy="90" r="88" fill="url(#cvHalo)"/>
      <circle class="cv-ring" cx="90" cy="90" r="87" fill="none" stroke="${aD}" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="28 8 4 8 20 8 4 10" pathLength="360" opacity="0.72"/>
      <circle class="cv-shadow" cx="90" cy="94" r="82" fill="#000000"/>
      <circle cx="90" cy="90" r="82" fill="none" stroke="${aD}" stroke-opacity="0.24" stroke-width="3.4"/>
      <circle cx="90" cy="90" r="82" fill="#050b10" stroke="#020609" stroke-width="4"/>
      <circle cx="90" cy="90" r="81" fill="none" stroke="url(#cvRim)" stroke-width="5"/>
      <circle cx="90" cy="90" r="77.2" fill="none" stroke="#03090f" stroke-width="1.8"/>
      <circle cx="90" cy="90" r="74.6" fill="none" stroke="${aD}" stroke-opacity="0.95" stroke-width="1.4"/>
      <circle cx="90" cy="90" r="74" fill="url(#cvSeat)"/>
      <circle cx="90" cy="90" r="74" fill="url(#cvScanlines)" opacity="0.55"/>
      <path d="M32 60A66 66 0 0 1 73 22" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M147 121A66 66 0 0 1 114 154" fill="none" stroke="#000000" stroke-opacity="0.35" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M70 47H115L136 68V134Q136 140 130 140H70Q64 140 64 134V53Q64 47 70 47Z" fill="url(#cvBack)" stroke="#061018" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M64 42H108L130 64V132Q130 138 124 138H64Q58 138 58 132V48Q58 42 64 42Z" fill="none" stroke="${aD}" stroke-opacity="0.4" stroke-width="6" stroke-linejoin="round"/>
      <path d="M64 42H108L130 64V132Q130 138 124 138H64Q58 138 58 132V48Q58 42 64 42Z" fill="url(#cvPaper)" stroke="#07121b" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M108 42V57Q108 64 115 64H130Z" fill="url(#cvFold)" stroke="#07121b" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="67" y="49" width="34" height="5" rx="2.5" fill="${card.deep}"/>
      <rect x="67" y="59" width="24" height="29" rx="4.2" fill="url(#cvPhoto)" stroke="#07121b" stroke-width="1.4"/>
      <circle cx="79" cy="69" r="4.2" fill="#e9e4d7"/>
      <path d="M71.5 83Q72.5 76 79 76Q85.5 76 86.5 83Z" fill="#e9e4d7"/>
      <path d="M97 64H119M97 74H115M97 84H111" fill="none" stroke="#1d2b36" stroke-width="4.4" stroke-linecap="round" opacity="0.82"/>
      <path d="M67 101H120M67 112H109M67 123H95" fill="none" stroke="#33414a" stroke-width="4.6" stroke-linecap="round" opacity="0.72"/>
      <path d="M105 121L101 140L110 136L114 124Z" fill="url(#cvRibbon)" stroke="#061018" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M119 121L125 139L116 136L113 124Z" fill="url(#cvRibbon)" stroke="#061018" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="112" cy="109" r="18.6" fill="none" stroke="${aD}" stroke-width="1.5" opacity="0.8"/>
      <circle cx="112" cy="109" r="15" fill="url(#cvSeal)" stroke="#3a270e" stroke-width="2.2"/>
      <circle cx="112" cy="109" r="11.2" fill="none" stroke="#7d581f" stroke-opacity="0.75" stroke-width="1.2"/>
      <path d="M106.8 109.6L110.6 113.4L117.4 105.6" fill="none" stroke="#3a270e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <g clip-path="url(#cvPaperClip)">
        <rect x="50" y="36" width="90" height="110" fill="url(#cvScanlines)" opacity="0.62"/>
        <path class="cv-sheen" d="M86 34H100L78 146H64Z" fill="url(#cvSheen)"/>
      </g>
      <g clip-path="url(#cvOuterClip)">
        <g class="cv-scan">
          <rect x="6" y="16" width="168" height="11" fill="${aD}" opacity="0.16"/>
          <rect x="6" y="20" width="168" height="2.4" fill="${aD}"/>
        </g>
      </g>
    </g>`;
};

const CARDS = [
  {
    file: "cv-holo-en",
    label: "English CV",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
    deep: "#0e7490",
    seat: ["#1c4d5c", "#0b1a25", "#060b12"],
    ribbon: ["#5ee7f7", "#0b7285"],
  },
  {
    file: "cv-holo-de",
    label: "Lebenslauf",
    title: "Sepehr Mahmoudian — Deutscher Lebenslauf (PDF)",
    accent: ["#a78bfa", "#6d28d9"],
    deep: "#6d28d9",
    seat: ["#392a6a", "#15142b", "#070812"],
    ribbon: ["#c4b2ff", "#5b2bb8"],
  },
];

function render(card) {
  const [aD, aL] = card.accent;
  const scale = (SEAT / 180).toFixed(4);
  const tileX = SEAT_X - 1;
  const tileY = SEAT_Y - 1;
  const rectSize = SEAT + 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(card.title)}">
  <title>${escapeXML(card.title)}</title>
  <defs>
    <radialGradient id="wash" cx="50%" cy="30%" r="85%">
      <stop offset="0" stop-color="${aD}" stop-opacity="0.22"/>
      <stop offset="70%" stop-color="${aD}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <style>
    .badge-group { color: ${aD}; }
    .tile  { fill: ${panelD.fill}; fill-opacity: ${panelD.fillOpacity}; }
    .cv-shadow { opacity: 0.34; }
    .cv-halo { animation: cvHalo 6s ease-in-out infinite; }
    .cv-ring { transform-origin: 90px 90px; animation: cvRing 24s linear infinite; }
    .cv-sheen { animation: cvSheen 10s ease-in-out infinite; }
    .cv-scan { opacity: 0; animation: cvScan 6s ease-in-out infinite; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvHalo {
      0%, 100% { opacity: 0.72; }
      50% { opacity: 1; }
    }
    @keyframes cvRing {
      to { transform: rotate(360deg); }
    }
    @keyframes cvSheen {
      0%, 64% { transform: translateX(-64px); opacity: 0; }
      70% { opacity: 0.5; }
      84%, 100% { transform: translateX(112px); opacity: 0; }
    }
    @keyframes cvScan {
      0%, 64% { transform: translateY(0); opacity: 0; }
      70% { opacity: 0.6; }
      90% { transform: translateY(140px); opacity: 0.6; }
      95%, 100% { transform: translateY(140px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cv-halo, .cv-ring, .cv-sheen, .cv-scan { animation: none; }
      .cv-sheen, .cv-scan { opacity: 0; }
    }
    @media (prefers-color-scheme: light) {
      .badge-group { color: ${aL}; }
      .tile  { fill: ${panelL.fill}; fill-opacity: ${panelL.fillOpacity}; }
      .wash  { display: none; }
      .cv-shadow { opacity: 0.22; }
      .name  { fill: ${LINK_L}; }
    }
  </style>
  <g class="badge-group">
    <rect x="${tileX}" y="${tileY}" width="${rectSize}" height="${rectSize}" rx="${RX}" class="tile"/>
    <rect x="${tileX}" y="${tileY}" width="${rectSize}" height="${rectSize}" rx="${RX}" fill="url(#wash)" class="wash"/>
    <g transform="translate(${SEAT_X} ${SEAT_Y}) scale(${scale})">${glyphParts(card)}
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
