#!/usr/bin/env node
// scripts/section-titles.mjs
// Generates assets/title-<slug>.svg — pure private_CV/final_generic couture
// section dividers matching \cvsection (Pages 1–5) & \portmoduleshead (Page 3):
// symmetrical left/right 3-blade stitched couture rules flanking centered bold
// tracked Source Sans uppercase titles and antique-bronze registration diamonds
// (zero blinking cursors, zero bash '#' comments, zero vertical bars).
// Theme-adaptive (prefers-color-scheme), reduced-motion safe, zero deps.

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
import { PROJECTS, REPOS, AGENTS, RAILS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const W = 860;
const H = 48;
const MID = 24;
const BASE = 29.5;

const FEATURED_COUNT = PROJECTS.filter((p) => p.featured).length;
const SUPPORTING_COUNT = PROJECTS.length - FEATURED_COUNT;

const SECTIONS = [
  { slug: "pulse",     index: "01", label: "THE PULSE",           note: "ACTIVE SINCE 2014" },
  { slug: "work",      index: "02", label: "SELECTED WORK",       note: `${FEATURED_COUNT} FEATURED · ${SUPPORTING_COUNT} TOOLS` },
  { slug: "toolbox",   index: "03", label: "THE TOOLBOX",         note: `${RAILS.length} STACKS` },
  { slug: "agentic",   index: "04", label: "AGENTIC ENGINEERING", note: `${AGENTS.length} IN THE LOOP` },
  { slug: "elsewhere", index: "05", label: "ELSEWHERE",           note: "CORRESPONDENCE" },
];

const HEADING = {
  pulse: "The pulse",
  work: "Selected work",
  toolbox: "The toolbox",
  agentic: "Agentic engineering",
  elsewhere: "Elsewhere",
  more: "More repositories",
};

// Centered \cvsection symmetry for the 5 primary sections
function renderPrimary({ slug, index, label, note }) {
  const [inkD, inkL] = PALETTE.ink;
  const [mutedD, mutedL] = PALETTE.muted;

  const titleW = sansLen(label, 15.5, 3.4);
  const cx = W / 2;
  const leftDiamondX = Math.round(cx - titleW / 2 - 18);
  const rightDiamondX = Math.round(cx + titleW / 2 + 18);
  const leftRuleX1 = 36;
  const leftRuleX2 = leftDiamondX - 14;
  const rightRuleX1 = rightDiamondX + 14;
  const noteW = sansLen(note, 9.2, 1.3);
  const rightRuleX2 = Math.max(rightRuleX1 + 36, W - noteW - 18);

  const aria = HEADING[slug] || label.toLowerCase();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>${escapeXML(aria)}</title>
  <style>
    :root { color-scheme: light dark; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .idx    { font: 700 10.5px ${SANS}; fill: ${CV.bannerGold}; letter-spacing: 1.6px; }
    .label  { font: 700 15.5px ${SANS}; fill: ${inkD}; letter-spacing: 3.4px; }
    .cap    { font: 600 9.2px ${SANS}; fill: ${mutedD}; letter-spacing: 1.3px; }
    ${TRIPLE_BLADE_CSS.dark}
    text { paint-order: stroke; stroke: #0d1117; stroke-width: 2.2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #ffffff; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .idx { fill: ${CV.bronze[1]}; }
      .label { fill: ${CV.lapis[1]}; }
      .cap { fill: ${mutedL}; }
      ${TRIPLE_BLADE_CSS.light}
    }
  </style>
  <text x="6" y="${BASE - 1.5}" class="idx">${index}</text>
  ${tripleBladeMarkup({ x1: leftRuleX1, x2: leftRuleX2, y: MID, compact: true, align: "left" })}
  ${regDiamond(leftDiamondX, MID, 3.6)}
  <text x="${cx}" y="${BASE}" text-anchor="middle" class="label">${escapeXML(label)}</text>
  ${regDiamond(rightDiamondX, MID, 3.6)}
  ${tripleBladeMarkup({ x1: rightRuleX1, x2: rightRuleX2, y: MID, compact: true, align: "right" })}
  <text x="${W - 4}" y="${BASE - 1.5}" text-anchor="end" class="cap">${escapeXML(note)}</text>
</svg>
`;
}

// Left-anchored \portmoduleshead sub-section header for More repositories
function renderSubhead({ slug, label, note }) {
  const [inkD, inkL] = PALETTE.ink;
  const [mutedD, mutedL] = PALETTE.muted;

  const labelX = 22;
  const labelW = sansLen(label, 12.2, 2.4);
  const noteW = sansLen(note, 9.2, 1.3);
  const ruleX1 = labelX + labelW + 16;
  const ruleX2 = Math.max(ruleX1 + 40, W - noteW - 18);
  const aria = HEADING[slug] || label.toLowerCase();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>${escapeXML(aria)}</title>
  <style>
    :root { color-scheme: light dark; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .label  { font: 700 12.2px ${SANS}; fill: ${inkD}; letter-spacing: 2.4px; }
    .cap    { font: 600 9.2px ${SANS}; fill: ${mutedD}; letter-spacing: 1.3px; }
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
  ${regDiamond(9, MID, 3.8)}
  <text x="${labelX}" y="${BASE - 1}" class="label">${escapeXML(label)}</text>
  ${tripleBladeMarkup({ x1: ruleX1, x2: ruleX2, y: MID, compact: true })}
  <text x="${W - 4}" y="${BASE - 1.5}" text-anchor="end" class="cap">${escapeXML(note)}</text>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const s of SECTIONS) {
  const out = resolve(ASSETS, `title-${s.slug}.svg`);
  writeThemedPair(out, renderPrimary(s));
  console.log(`[section-titles] wrote ${out}`);
}

const moreOut = resolve(ASSETS, "title-more.svg");
writeThemedPair(
  moreOut,
  renderSubhead({ slug: "more", label: "MORE REPOSITORIES", note: `${REPOS.length} PUBLIC REPOSITORIES` })
);
console.log(`[section-titles] wrote ${moreOut}`);
