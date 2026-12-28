#!/usr/bin/env node
// scripts/toolbox-rails.mjs
// Generates assets/rail-<slug>.svg — miniature Triple-Blade Couture Stitched
// category rails matching \cvsubrule in private_CV: antique-bronze registration
// diamond, tracked uppercase label, cascading bronze / sapphire-teal / satin-gold
// stitched blades with animated sheen sweep, and right-aligned tool count.
// Theme-adaptive, reduced-motion safe, zero deps.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  PALETTE,
  MONO,
  SANS,
  TRIPLE_BLADE_CSS,
  escapeXML,
  charLen,
  regDiamond,
  sweepDefs,
  tripleBladeMarkup,
} from "./tokens.mjs";
import { RAILS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const W = 860;
const H = 30;
const MID = 15;
const BASE = 19.5;
const LABEL_X = 24;
const RIGHT = 856;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;

function render(r) {
  const visible = r.label.replace(/&amp;/g, "&");
  const labelW = Math.round(visible.length * 9.0 + Math.max(0, visible.length - 1) * 2.5);
  const countStr = `# ${r.count} tools`;
  const countW = charLen(countStr, 10, 1.6);
  const ruleX1 = LABEL_X + labelW + 16;
  const ruleX2 = RIGHT - countW - 14;
  const sweepId = `rail-${r.slug}`;
  const sweep = sweepDefs(sweepId, {
    x1from: ruleX1 - 110,
    x1to: ruleX2,
    x2from: ruleX1,
    x2to: ruleX2 + 110,
    color: CV.bannerChampagne,
    dur: "3.4s",
  }).replace(/dur="3.4s"/g, `dur="3.4s" begin="${r.begin}"`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(visible)} stack">
  <title>${escapeXML(visible)} stack</title>
  <defs>${sweep}</defs>
  <style>
    :root { color-scheme: light dark; }
    .reg-diamond { fill: ${CV.headerGold}; }
    .label { font: 700 12.5px ${SANS}; fill: ${inkD}; letter-spacing: 2.5px; }
    .cap   { font: 600 10px ${MONO}; fill: ${mutedD}; letter-spacing: 1.6px; }
    ${TRIPLE_BLADE_CSS.dark}
    text { paint-order: stroke; stroke: #0d1117; stroke-width: 2.4; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #ffffff; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .label { fill: ${inkL}; }
      .cap { fill: ${mutedL}; }
      ${TRIPLE_BLADE_CSS.light}
    }
    @media (prefers-reduced-motion: reduce) { animate { display: none; } }
  </style>
  ${regDiamond(9, MID, 4.2)}
  <text x="${LABEL_X}" y="${BASE}" class="label" textLength="${labelW}" lengthAdjust="spacingAndGlyphs">${r.label}</text>
  ${tripleBladeMarkup({ x1: ruleX1, x2: ruleX2, y: MID, compact: true })}
  <rect x="${ruleX1}" y="${MID - 4}" width="${ruleX2 - ruleX1}" height="8" fill="url(#${sweepId})" opacity="0.52"/>
  <text x="${RIGHT}" y="${BASE}" text-anchor="end" class="cap">${countStr}</text>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const r of RAILS) {
  const out = resolve(ASSETS, `rail-${r.slug}.svg`);
  writeThemedPair(out, render(r));
  console.log(`[toolbox-rails] wrote ${out}`);
}
