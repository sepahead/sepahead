#!/usr/bin/env node
// scripts/repo-tree.mjs
// Generates assets/repo-tree.svg — Haute-Maroquinerie stitched-leather folio
// directory listing of the public "More repositories" under Selected Work.
// Midnight Prussian Sapphire stitched leather (dark) / Warm Alabaster Parchment
// stitched leather (light) with Mina-Khani silk watermark, 3-zone Art Deco
// crowns, antique-brass tree branches, and satin-champagne comms rail.
// Theme-adaptive, reduced-motion safe, zero deps.

import { mkdirSync, readFileSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  PALETTE,
  MONO,
  CURBLINK_KEYFRAMES,
  escapeXML,
  charLen,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  minaKhaniPattern,
  sweepDefs,
} from "./tokens.mjs";
import { REPOS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "assets", "repo-tree.svg");

async function hydrateBadges(list) {
  try {
    const committed = readFileSync(
      resolve(__dirname, "..", "assets", "repo-tree-dark.svg"),
      "utf8"
    );
    const published = new Map(
      [...committed.matchAll(
        /class="name">([^<]+)<\/text><text[^>]*class="badge">(?:&#9733;|forks )([\d,]+)<\/text>/g
      )].map((match) => [match[1], Number(match[2].replace(/,/g, ""))])
    );
    for (const r of list) {
      const count = published.get(r.name);
      if (Number.isFinite(count)) r.count = count;
    }
  } catch {
    // First generation fallback
  }

  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
  if (!token) {
    console.warn("[repo-tree] no token; using published/baked-in badge counts.");
    return;
  }
  for (const r of list) {
    if (!r.repo || !r.metric) continue;
    try {
      const res = await fetch(`https://api.github.com/repos/${r.repo}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "sepahead-repo-tree/1.0" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      const live = r.metric === "forks" ? j.forks_count : j.stargazers_count;
      if (typeof live === "number") r.count = live;
    } catch (e) {
      throw new Error(
        `[repo-tree] ${r.metric} fetch failed for ${r.repo} (${e.message}); ` +
          "refusing to overwrite published counts"
      );
    }
  }
}
await hydrateBadges(REPOS);

// Layout (preserves exact 860 × 258 viewBox for 5 repos)
const W = 860;
const X = 40;
const RIGHT = 820;
const TRUNK_X = 48;
const NAME_X = 72;
const NOTE_RIGHT = 812;
const PROMPT_Y = 40;
const ROOT_Y = 72;
const ROW0_Y = 102;
const PITCH = 30;
const n = REPOS.length;
const lastBaseline = ROW0_Y + (n - 1) * PITCH;
const H = lastBaseline + 36;
const trunkBottom = lastBaseline - 4;
const railY = H - 20;
const spineEnd = H - 18;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;
const [ruleD, ruleL] = PALETTE.rule;
const [goldD, goldL] = PALETTE.accents.work;
const [tealD, tealL] = PALETTE.accents.pulse;
const [flowD, flowL] = PALETTE.flow;
const fCss = folioCSS("rt");

const HEADER = "❯ tree ~/sep --pub --sort activity";
const cmdCursorX = X + charLen(HEADER, 14, 0) + 6;

const sweepFwd = sweepDefs("sweepFwd", {
  x1from: -120,
  x1to: RIGHT,
  x2from: 0,
  x2to: RIGHT + 120,
  color: CV.bannerChampagne,
  dur: "3.6s",
});

const rows = REPOS.map((r, i) => {
  const baseline = ROW0_Y + i * PITCH;
  const cy = baseline - 4;
  let badge = "";
  if (r.metric && r.count != null) {
    const bx = NAME_X + charLen(r.name, 14, 0) + 12;
    const text = r.metric === "forks" ? `forks ${r.count}` : `&#9733;${r.count}`;
    badge = `<text x="${bx}" y="${baseline}" class="badge">${text}</text>`;
  }
  return `  <path d="M${TRUNK_X} ${cy} H66" class="branch"/><circle cx="67.5" cy="${cy}" r="1.7" class="branch-dot"/><text x="${NAME_X}" y="${baseline}" class="name">${escapeXML(r.name)}</text>${badge}<text x="${NOTE_RIGHT}" y="${baseline}" text-anchor="end" class="note">// ${escapeXML(r.area)}</text>`;
}).join("\n");

const aria =
  "More repositories: a directory tree of " + n + " public repos under sepahead. " +
  REPOS.map((r) => {
    const tag = r.metric === "stars" ? ` (${r.count} stars)` : r.metric === "forks" ? ` (forked by ${r.count})` : "";
    return `${r.name}${tag}: ${r.full}.`;
  }).join(" ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>More repositories</title>
  <defs>
    ${folioGradientDefs("rt")}
    ${minaKhaniPattern("rtMina", "silk-stroke", "silk-dot")}
    ${sweepFwd}
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .spine { fill: ${goldD}; }
    .prompt{ font: 600 14px ${MONO}; fill: ${goldD}; }
    .cmd   { font: 600 14px ${MONO}; fill: ${inkD}; }
    .arg, .flag { font: 600 14px ${MONO}; fill: ${mutedD}; }
    .val   { font: 600 14px ${MONO}; fill: ${tealD}; }
    .root  { font: 700 14px ${MONO}; fill: ${CV.bannerChampagne}; }
    .branch{ stroke: ${goldD}; stroke-opacity: 0.62; stroke-width: 1.3; fill: none; stroke-linecap: round; }
    .branch-dot { fill: ${tealD}; }
    .name  { font: 600 14px ${MONO}; fill: ${inkD}; }
    .badge { font: 600 11px ${MONO}; fill: ${CV.bannerChampagne}; }
    .note  { font: 400 12.5px ${MONO}; fill: ${mutedD}; }
    .rail  { stroke: ${ruleD}; stroke-width: 1; }
    .flow  { fill: none; stroke: ${flowD}; stroke-width: 2.2; stroke-dasharray: 1.5 9; stroke-linecap: round; opacity: 0.85; }
    .cursor{ fill: ${goldD}; animation: curblink 1s steps(1) infinite; }
    ${CURBLINK_KEYFRAMES}
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 2.2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fbf9f3; }
      ${fCss.light}
      .spine { fill: ${goldL}; }
      .branch { stroke: ${goldL}; stroke-opacity: 0.56; }
      .branch-dot { fill: ${tealL}; }
      .prompt, .root, .badge { fill: ${goldL}; }
      .val { fill: ${tealL}; }
      .cursor { fill: ${goldL}; }
      .cmd, .name { fill: ${inkL}; }
      .arg, .flag, .note { fill: ${mutedL}; }
      .rail { stroke: ${ruleL}; }
      .flow { stroke: ${flowL}; }
    }
    @media (prefers-reduced-motion: reduce) {
      animate { display: none; }
      .cursor { animation: none; visibility: hidden; }
      .flow { display: none; }
    }
  </style>

  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 16, welt: 5.5, idPrefix: "rt", patternId: "rtMina", crownInset: 28, crownHalfH: 1.1 })}
  <rect x="${X}" y="1.5" width="${RIGHT - X}" height="2.4" rx="1.2" fill="url(#sweepFwd)" opacity="0.72"/>
  <path d="M16 18 L18 22 V${spineEnd - 4} L16 ${spineEnd} L14 ${spineEnd - 4} V22 Z" class="spine"/>

  <text x="${X}" y="${PROMPT_Y}"><tspan class="prompt">&#10095;</tspan><tspan class="cmd" dx="8.4">tree</tspan><tspan class="arg" dx="8.4">~/sep</tspan><tspan class="flag" dx="8.4">--pub</tspan><tspan class="flag" dx="8.4">--sort</tspan><tspan class="val" dx="8.4">activity</tspan></text>
  <rect x="${cmdCursorX.toFixed(0)}" y="${PROMPT_Y - 13}" width="8" height="15" rx="1" class="cursor"/>

  <text x="${X}" y="${ROOT_Y}" class="root">sepahead/</text>
  <path d="M${TRUNK_X} ${ROOT_Y + 8} V${trunkBottom}" class="branch"/>
${rows}

  <line x1="${X}" y1="${railY}" x2="${RIGHT}" y2="${railY}" class="rail"/>
  <path d="M${X} ${railY} H${RIGHT}" class="flow">
    <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1.6s" repeatCount="indefinite"/>
  </path>
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeThemedPair(OUT, svg);
console.log(`[repo-tree] wrote ${OUT} (${svg.length} bytes)`);
