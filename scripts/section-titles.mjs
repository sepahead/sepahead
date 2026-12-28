#!/usr/bin/env node
// scripts/section-titles.mjs
// Generates assets/title-<slug>.svg — open editorial section headers directly
// matching private_CV/final_generic Page 3 (\portsectionhead & \cvsubrule):
// antique-bronze registration diamond, optional two-digit index (01..05),
// tracked Source Sans uppercase title, cascading 3-blade stitched couture rule
// (Antique Bronze / Prussian Sapphire-Teal / Satin Gold), animated champagne
// sheen sweep, and right-anchored metadata caption. Deliberately carries NO
// thick vertical left accent bar.
// Theme-adaptive (prefers-color-scheme), reduced-motion safe, zero deps.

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
  CURBLINK_KEYFRAMES,
  escapeXML,
  charLen,
  regDiamond,
  sweepDefs,
  tripleBladeMarkup,
} from "./tokens.mjs";
import { PROJECTS, REPOS, AGENTS, RAILS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const W = 860;
const H = 52;
const MID = 27;
const BASE = 32;

const FEATURED_COUNT = PROJECTS.filter((p) => p.featured).length;
const SUPPORTING_COUNT = PROJECTS.length - FEATURED_COUNT;

const SECTIONS = [
  { slug: "pulse",     index: "01", label: "THE PULSE",           comment: "# active since 2014", accent: "pulse",     begin: "0s" },
  { slug: "work",      index: "02", label: "SELECTED WORK",       comment: `# ${FEATURED_COUNT} featured · ${SUPPORTING_COUNT} tools`, accent: "work",      begin: "0.3s" },
  { slug: "toolbox",   index: "03", label: "THE TOOLBOX",         comment: `# ${RAILS.length} stacks`,      accent: "toolbox",   begin: "0.6s" },
  { slug: "agentic",   index: "04", label: "AGENTIC ENGINEERING", comment: `# ${AGENTS.length} in the loop`, accent: "agentic",   begin: "0.9s" },
  { slug: "elsewhere", index: "05", label: "ELSEWHERE",           comment: "# always open",                 accent: "elsewhere", begin: "1.2s" },
];

const HEADING = {
  pulse: "The pulse",
  work: "Selected work",
  toolbox: "The toolbox",
  agentic: "Agentic engineering",
  elsewhere: "Elsewhere",
  more: "More repositories",
};

function renderBanner({ slug, index = null, label, comment, accent, begin = "0s" }) {
  const [accentD, accentL] = PALETTE.accents[accent];
  const [inkD, inkL] = PALETTE.ink;
  const [mutedD, mutedL] = PALETTE.muted;

  const hasIndex = index !== null;
  const diamondX = 8;
  const idxX = 22;
  const labelX = hasIndex ? 50 : 22;
  const labelW = Math.round(label.length * 10.6 + Math.max(0, label.length - 1) * 3.1);
  const cursorX = labelX + labelW + 10;
  const commentW = charLen(comment, 11, 1.4);
  const ruleX1 = cursorX + 20;
  const ruleX2 = Math.max(ruleX1 + 40, 852 - commentW - 16);

  const sweepId = `titleSweep-${slug}`;
  const sweep = sweepDefs(sweepId, {
    x1from: ruleX1 - 90,
    x1to: ruleX2,
    x2from: ruleX1,
    x2to: ruleX2 + 90,
    color: CV.bannerChampagne,
    dur: "3.8s",
  }).replace(/dur="3.8s"/g, `dur="3.8s" begin="${begin}"`);

  const aria = HEADING[slug] || label.toLowerCase();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>${escapeXML(aria)}</title>
  <defs>${sweep}</defs>
  <style>
    :root { color-scheme: light dark; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .idx    { font: 700 13px ${MONO}; fill: ${CV.bannerGold}; letter-spacing: 1.2px; }
    .label  { font: 700 15px ${SANS}; fill: ${inkD}; letter-spacing: 3.1px; }
    .cap    { font: 600 11px ${MONO}; fill: ${mutedD}; letter-spacing: 1.4px; }
    .cursor { fill: ${accentD}; animation: curblink 1s steps(1) ${begin} infinite; }
    .rule-sub { stroke: ${CV.hairlineDark}; stroke-width: 0.75; stroke-opacity: 0.7; }
    ${TRIPLE_BLADE_CSS.dark}
    ${CURBLINK_KEYFRAMES}
    text { paint-order: stroke; stroke: #0d1117; stroke-width: 2.6; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #ffffff; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .idx { fill: ${CV.bronze[1]}; }
      .label { fill: ${inkL}; }
      .cap { fill: ${mutedL}; }
      .cursor { fill: ${accentL}; }
      .rule-sub { stroke: ${CV.hairlineLight}; }
      ${TRIPLE_BLADE_CSS.light}
    }
    @media (prefers-reduced-motion: reduce) {
      animate { display: none; }
      .cursor { animation: none; visibility: hidden; }
    }
  </style>
  ${regDiamond(diamondX, MID, 4.3)}
  ${hasIndex ? `<text x="${idxX}" y="${BASE}" class="idx">${index}</text>` : ""}
  <text x="${labelX}" y="${BASE}" class="label" textLength="${labelW}" lengthAdjust="spacingAndGlyphs">${escapeXML(label)}</text>
  <rect x="${cursorX}" y="21" width="7" height="13" rx="1" class="cursor"/>
  ${tripleBladeMarkup({ x1: ruleX1, x2: ruleX2, y: MID })}
  <rect x="${ruleX1}" y="${MID - 5.5}" width="${ruleX2 - ruleX1}" height="11" fill="url(#${sweepId})" opacity="0.55"/>
  <text x="854" y="${BASE - 1}" text-anchor="end" class="cap">${escapeXML(comment)}</text>
  <line x1="6" y1="47.5" x2="854" y2="47.5" class="rule-sub"/>
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const s of SECTIONS) {
  const out = resolve(ASSETS, `title-${s.slug}.svg`);
  writeThemedPair(out, renderBanner(s));
  console.log(`[section-titles] wrote ${out}`);
}

const moreOut = resolve(ASSETS, "title-more.svg");
writeThemedPair(
  moreOut,
  renderBanner({ slug: "more", label: "MORE REPOSITORIES", comment: `# ${REPOS.length} repos`, accent: "work", begin: "0.6s" })
);
console.log(`[section-titles] wrote ${moreOut}`);
