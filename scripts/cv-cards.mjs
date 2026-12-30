#!/usr/bin/env node
// scripts/cv-cards.mjs
// Generates the self-hosted CV / Lebenslauf cards used by the profile README:
// assets/cv-holo-en.svg and assets/cv-holo-de.svg (written as dark/light pairs).
// Each card is one image (a holographic CV projection above the edition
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

// The CV mark is a free-floating hologram: a glowing projector base sends a
// translucent light cone upward, and a see-through CV sheet floats in the beam.
// The sheet uses luminous line work on a faint glass fill, with scanlines, a
// moving scan beam, an echo outline, HUD corner brackets, rising particles and
// a digital check seal. No solid medallion or card tile: the page background
// shows through the projection. Reduced motion keeps it still. Drawn in its
// own 180×180 coordinate space and scaled into the 72px seat.
const glyphParts = (card) => {
  const [aD] = card.accent;
  const bright = card.bright;
  const deep = card.deep;
  const sheet = "M62 22H108L128 42V114Q128 122 120 122H62Q54 122 54 114V30Q54 22 62 22Z";
  return `
    <defs>
      <filter id="cvGlowD" x="-45%" y="-45%" width="190%" height="190%">
        <feGaussianBlur stdDeviation="2.6" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="cvGlowL" x="-45%" y="-45%" width="190%" height="190%">
        <feGaussianBlur stdDeviation="0.7" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="cvCone" x1="90" y1="160" x2="90" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${aD}" stop-opacity="0.42"/>
        <stop offset="0.45" stop-color="${aD}" stop-opacity="0.20"/>
        <stop offset="1" stop-color="${aD}" stop-opacity="0.03"/>
      </linearGradient>
      <linearGradient id="cvSheet" x1="54" y1="22" x2="128" y2="122" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${aD}" stop-opacity="0.40"/>
        <stop offset="0.52" stop-color="${deep}" stop-opacity="0.22"/>
        <stop offset="1" stop-color="${deep}" stop-opacity="0.42"/>
      </linearGradient>
      <linearGradient id="cvFold" x1="108" y1="22" x2="128" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${aD}" stop-opacity="0.9"/>
        <stop offset="1" stop-color="${deep}" stop-opacity="0.75"/>
      </linearGradient>
      <linearGradient id="cvBeam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${aD}" stop-opacity="0"/>
        <stop offset="0.6" stop-color="${aD}" stop-opacity="0.25"/>
        <stop offset="0.8" stop-color="${aD}" stop-opacity="0.9"/>
        <stop offset="1" stop-color="${aD}" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="cvHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${aD}" stop-opacity="0.30"/>
        <stop offset="0.6" stop-color="${aD}" stop-opacity="0.12"/>
        <stop offset="1" stop-color="${aD}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="cvScan" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="1" fill="${deep}" fill-opacity="0.5"/>
      </pattern>
      <clipPath id="cvSheetClip">
        <path d="${sheet}"/>
      </clipPath>
    </defs>
    <g id="cv-holo-projection">
      <ellipse class="cv-halo" cx="90" cy="80" rx="70" ry="64" fill="url(#cvHalo)"/>
      <g class="cv-inkdim" fill="none" stroke-width="1.6" stroke-linecap="round" opacity="0.62">
        <path d="M38 44V26H56M142 44V26H124M38 100V118H56M142 100V118H124"/>
        <path d="M38 34H43M142 34H137M38 110H43M142 110H137" stroke-width="1.1"/>
      </g>
      <g class="cv-glow">
        <path d="M72 159L48 30Q90 15 132 30L108 159Z" fill="url(#cvCone)"/>
        <path class="cv-inkdim" d="M78 159L66 24M90 159V16M102 159L114 24" fill="none" stroke-opacity="0.2" stroke-width="0.9" stroke-dasharray="3 5"/>
      </g>
      <g class="cv-float cv-glowf">
        <path d="${sheet}" transform="translate(6 -4)" fill="none" stroke="${aD}" stroke-opacity="0.4" stroke-width="1.3" stroke-linejoin="round" stroke-dasharray="3 3.5"/>
        <path d="${sheet}" fill="url(#cvSheet)" stroke="${bright}" stroke-width="2.8" stroke-linejoin="round" class="cv-ink"/>
        <path d="${sheet}" transform="translate(2.6 2.6)" fill="none" stroke="${aD}" stroke-opacity="0.6" stroke-width="1" stroke-linejoin="round"/>
        <g clip-path="url(#cvSheetClip)">
          <rect x="54" y="22" width="74" height="100" fill="url(#cvScan)" opacity="0.55"/>
          <rect x="60.5" y="31" width="22" height="25" rx="3" fill="${aD}" fill-opacity="0.18" stroke="${bright}" stroke-width="1.5" class="cv-ink"/>
          <circle cx="71.5" cy="39.5" r="3.7" class="cv-fill" opacity="0.95"/>
          <path d="M65 53.6Q65.6 47.6 71.5 47.6Q77.4 47.6 78 53.6Z" class="cv-fill" opacity="0.9"/>
          <rect x="88" y="32.5" width="25" height="5.2" rx="2.6" class="cv-fill" opacity="0.95"/>
          <path d="M88 43.5H114M88 51H108" fill="none" stroke="${bright}" stroke-width="3.2" stroke-linecap="round" opacity="0.7" class="cv-ink"/>
          <path d="M61 63H117M61 71.5H110M61 80H115M61 88.5H102" fill="none" stroke="${bright}" stroke-width="3.4" stroke-linecap="round" opacity="0.85" class="cv-ink"/>
          <path d="M61 100H92M61 108.5H84" fill="none" stroke="${bright}" stroke-width="3.2" stroke-linecap="round" opacity="0.62" class="cv-ink"/>
          <g class="cv-seal">
            <circle cx="107" cy="103" r="11.5" fill="${deep}" fill-opacity="0.4" stroke="${bright}" stroke-width="2.2" class="cv-ink"/>
            <circle cx="107" cy="103" r="7.6" fill="none" stroke="${aD}" stroke-width="0.9" stroke-dasharray="2 2" opacity="0.85"/>
            <path d="M102.4 103.4L105.8 106.8L111.7 100.4" fill="none" stroke="${bright}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="cv-ink"/>
          </g>
          <rect class="cv-beam" x="52" y="18" width="78" height="10" fill="url(#cvBeam)"/>
          <path d="M108 22V35Q108 42 115 42H128Z" fill="url(#cvFold)" stroke="${bright}" stroke-width="1.8" stroke-linejoin="round" class="cv-ink"/>
        </g>
      </g>
      <g class="cv-base">
        <ellipse class="cv-inkdim" cx="90" cy="158" rx="48" ry="12" fill="none" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="5 5"/>
        <ellipse class="cv-inkdim" cx="90" cy="158" rx="33" ry="8.4" fill="none" stroke-width="1.8"/>
        <ellipse cx="90" cy="158" rx="20" ry="5" fill="${aD}" fill-opacity="0.35"/>
        <ellipse cx="90" cy="157.4" rx="12" ry="2.9" class="cv-fill" opacity="0.95"/>
      </g>
      <g class="cv-fill">
        <circle class="cv-p" cx="50" cy="98" r="1.5" opacity="0.8"/>
        <circle class="cv-p cv-p2" cx="128" cy="70" r="1.3" opacity="0.7"/>
        <circle class="cv-p cv-p3" cx="67" cy="132" r="1.7" opacity="0.8"/>
        <circle class="cv-p cv-p2" cx="112" cy="130" r="1.4" opacity="0.75"/>
        <circle class="cv-p cv-p3" cx="143" cy="92" r="1.2" opacity="0.65"/>
        <circle class="cv-p" cx="56" cy="34" r="1.2" opacity="0.65"/>
      </g>
    </g>`;
};

const CARDS = [
  {
    file: "cv-holo-en",
    label: "English CV",
    title: "Sepehr Mahmoudian — English Curriculum Vitae (PDF)",
    accent: ["#22d3ee", "#0e7490"],
    bright: "#a5f3fc",
    deep: "#0e7490",
  },
  {
    file: "cv-holo-de",
    label: "Lebenslauf",
    title: "Sepehr Mahmoudian — Deutscher Lebenslauf (PDF)",
    accent: ["#a78bfa", "#6d28d9"],
    bright: "#ddd6fe",
    deep: "#6d28d9",
  },
];

function render(card) {
  const [aD, aL] = card.accent;
  const scale = (SEAT / 180).toFixed(4);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(card.title)}">
  <title>${escapeXML(card.title)}</title>
  <style>
    .badge-group { color: ${aD}; }
    .cv-ink { stroke: ${card.bright}; }
    .cv-inkdim { stroke: ${aD}; }
    .cv-fill { fill: ${card.bright}; }
    .cv-glowf { filter: url(#cvGlowD); }
    .cv-halo { animation: cvHalo 5s ease-in-out infinite; }
    .cv-glow { animation: cvGlow 4.5s ease-in-out infinite; }
    .cv-float { animation: cvFloat 5.6s ease-in-out infinite, cvFlicker 6.5s steps(1) infinite; }
    .cv-base { animation: cvBase 4.5s ease-in-out infinite; }
    .cv-beam { opacity: 0; animation: cvBeam 4.5s linear infinite; }
    .cv-p { animation: cvRise 4.8s linear infinite; }
    .cv-p2 { animation-delay: 1.6s; }
    .cv-p3 { animation-delay: 2.9s; }
    .name  { font: 600 ${LABEL_PX}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; fill: ${LINK_D}; }
    @keyframes cvHalo {
      0%, 100% { opacity: 0.55; }
      50% { opacity: 0.95; }
    }
    @keyframes cvGlow {
      0%, 100% { opacity: 0.72; }
      50% { opacity: 1; }
    }
    @keyframes cvFloat {
      0%, 100% { transform: translateY(1.4px); }
      50% { transform: translateY(-1.8px); }
    }
    @keyframes cvFlicker {
      0%, 40%, 43%, 46%, 76%, 79%, 100% { opacity: 1; }
      41% { opacity: 0.82; }
      44% { opacity: 0.88; }
      77% { opacity: 0.9; }
    }
    @keyframes cvBase {
      0%, 100% { opacity: 0.8; }
      50% { opacity: 1; }
    }
    @keyframes cvBeam {
      0% { transform: translateY(0); opacity: 0; }
      8% { opacity: 0.85; }
      55% { transform: translateY(100px); opacity: 0.85; }
      62%, 100% { transform: translateY(100px); opacity: 0; }
    }
    @keyframes cvRise {
      0% { transform: translateY(4px); opacity: 0; }
      18% { opacity: 0.85; }
      78% { opacity: 0.7; }
      100% { transform: translateY(-16px); opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cv-halo, .cv-glow, .cv-float, .cv-base, .cv-beam, .cv-p { animation: none; }
      .cv-beam { opacity: 0; }
    }
    @media (prefers-color-scheme: light) {
      .badge-group { color: ${aL}; }
      .cv-ink { stroke: ${aL}; }
      .cv-inkdim { stroke: ${aL}; }
      .cv-fill { fill: ${aL}; }
      .cv-glowf { filter: url(#cvGlowL); }
      .name  { fill: ${LINK_L}; }
    }
  </style>
  <g class="badge-group">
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
