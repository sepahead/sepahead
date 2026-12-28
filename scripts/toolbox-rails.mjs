#!/usr/bin/env node
// scripts/toolbox-rails.mjs
// Generates assets/rail-<slug>.svg — pure private_CV/final_generic \portmoduleshead
// category rails: antique-bronze registration diamond, tracked Source Sans
// uppercase label, cascading triple-blade stitched couture rule, and right-
// aligned uppercase count (zero '#' bash comments, zero monospace).
// Theme-adaptive, reduced-motion safe, zero deps.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  PALETTE,
  SANS,
  TRIPLE_BLADE_CSS,
  escapeXML,
  regDiamond,
  sansLen,
  tripleBladeMarkup,
} from "./tokens.mjs";
import { RAILS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const W = 860;
const H = 30;
const MID = 15;
const BASE = 19;
const LABEL_X = 22;
const RIGHT = 856;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;

function render(r) {
  const visible = r.label.replace(/&amp;/g, "&");
  const labelW = sansLen(visible, 11.2, 2.2);
  const countStr = `${r.count} TOOLS`;
  const countW = sansLen(countStr, 9.2, 1.4);
  const ruleX1 = LABEL_X + labelW + 16;
  const ruleX2 = RIGHT - countW - 16;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(visible)} stack">
  <title>${escapeXML(visible)} stack</title>
  <style>
    :root { color-scheme: light dark; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .label { font: 700 11.2px ${SANS}; fill: ${inkD}; letter-spacing: 2.2px; }
    .cap   { font: 600 9.2px ${SANS}; fill: ${mutedD}; letter-spacing: 1.4px; }
    ${TRIPLE_BLADE_CSS.dark}
    text { paint-order: stroke; stroke: #0d1117; stroke-width: 2.2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #ffffff; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .label { fill: ${CV.lapis[1]}; }
      .cap { fill: ${mutedL}; }
      ${TRIPLE_BLADE_CSS.light}
    }
  </style>
  ${regDiamond(9, MID, 3.6)}
  <text x="${LABEL_X}" y="${BASE}" class="label">${r.label}</text>
  ${tripleBladeMarkup({ x1: ruleX1, x2: ruleX2, y: MID, compact: true })}
  <text x="${RIGHT}" y="${BASE - 0.5}" text-anchor="end" class="cap">${countStr}</text>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const r of RAILS) {
  const out = resolve(ASSETS, `rail-${r.slug}.svg`);
  writeThemedPair(out, render(r));
  console.log(`[toolbox-rails] wrote ${out}`);
}
