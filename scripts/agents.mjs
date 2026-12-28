#!/usr/bin/env node
// scripts/agents.mjs
// Generates assets/agents.svg — Haute-Maroquinerie stitched-leather folio
// manifest for the Agentic Engineering stack: Prussian Sapphire stitched leather
// (dark) / Warm Alabaster Parchment stitched leather (light) with Mina-Khani
// silk watermark, 3-zone metallic crowns, malachite-emerald live telemetry pips
// (matching private_CV's portagent hue), and brass-rimmed role pills.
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
  CURBLINK_KEYFRAMES,
  escapeXML,
  charLen,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  minaKhaniPattern,
  regDiamond,
  sweepDefs,
} from "./tokens.mjs";
import { AGENTS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "assets", "agents.svg");

const W = 860;
const X = 40;
const RIGHT = 820;
const ROW0_Y = 92;
const PITCH = 30;
const H = ROW0_Y + AGENTS.length * PITCH + 40; // 282

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;
const [ruleD, ruleL] = PALETTE.rule;
const [emD, emL] = PALETTE.accents.agentic;
const [flowD, flowL] = PALETTE.flow;
const fCss = folioCSS("ag");

const HEADER = "❯ stack --status live";
const cmdCursorX = X + charLen(HEADER, 14, 0) + 6;

const rows = AGENTS.map((a, i) => {
  const y = ROW0_Y + i * PITCH;
  const cy = y - 4;
  const nameW = charLen(a.name, 15, 0);
  const chipX = X + 22 + nameW + 14;
  const chipW = Math.round(a.role.length * 7.8 + 18);
  const noteX = chipX + chipW + 12;
  const ring = a.lead
    ? `<circle cx="${X + 6}" cy="${cy}" r="7.5" fill="none" class="pip-ring"/>`
    : "";
  return `  <g>
    ${ring}
    <circle cx="${X + 6}" cy="${cy}" r="3.8" class="pip${a.lead ? " pip-lead" : ""}">
      <animate attributeName="opacity" values="1;0.38;1" dur="1.8s" begin="${(i * 0.25).toFixed(2)}s" repeatCount="indefinite"/>
    </circle>
    <text x="${X + 22}" y="${y + 4.5}" class="name${a.lead ? " name-lead" : ""}">${escapeXML(a.name)}</text>
    <rect x="${chipX}" y="${y - 9.5}" width="${chipW}" height="21" rx="5.5" class="chip${a.lead ? " chip-lead" : ""}"/>
    <text x="${chipX + chipW / 2}" y="${y + 4.5}" text-anchor="middle" class="chip-label${a.lead ? " chip-label-lead" : ""}">${escapeXML(a.role)}</text>
    <text x="${noteX}" y="${y + 4}" class="note">// ${escapeXML(a.note)}</text>
  </g>`;
}).join("\n");

const sweepFwd = sweepDefs("sweepFwd", {
  x1from: -120,
  x1to: RIGHT,
  x2from: 0,
  x2to: RIGHT + 120,
  color: emD,
  dur: "3.6s",
});

const railY = H - 22;
const aria =
  "Agentic stack manifest: the agents and environment I build with. " +
  AGENTS.map((agent) => `${agent.name} (${agent.role}, ${agent.note})`).join("; ") +
  ". The loop never sleeps.";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>Agents manifest</title>
  <defs>
    ${folioGradientDefs("ag")}
    ${minaKhaniPattern("agMina", "silk-stroke", "silk-dot")}
    ${sweepFwd}
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .spine { fill: ${emD}; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .cap   { font: 700 10.5px ${SANS}; fill: ${CV.bannerLabel}; letter-spacing: 2.2px; }
    .prompt{ font: 600 14px ${MONO}; fill: ${emD}; }
    .cmd   { font: 600 14px ${MONO}; fill: ${inkD}; }
    .flag  { font: 600 14px ${MONO}; fill: ${mutedD}; }
    .live  { font: 700 14px ${MONO}; fill: ${emD}; }
    .name  { font: 600 14.5px ${MONO}; fill: ${inkD}; }
    .name-lead { fill: ${CV.bannerChampagne}; font-weight: 700; }
    .chip  { fill: ${emD}; fill-opacity: 0.09; stroke: ${emD}; stroke-opacity: 0.52; stroke-width: 1; }
    .chip-lead { fill: ${CV.headerGold}; fill-opacity: 0.14; stroke: ${CV.bannerGold}; stroke-opacity: 0.65; }
    .chip-label { font: 600 10.5px ${MONO}; fill: ${emD}; }
    .chip-label-lead { fill: ${CV.bannerChampagne}; }
    .note  { font: 400 12.2px ${MONO}; fill: ${mutedD}; }
    .pip   { fill: ${emD}; }
    .pip-lead { fill: ${CV.bannerChampagne}; }
    .pip-ring { stroke: ${CV.bannerGold}; stroke-opacity: 0.65; stroke-width: 1.1; stroke-dasharray: 2.2 2.2; }
    .rail  { stroke: ${ruleD}; stroke-width: 1; }
    .flow  { fill: none; stroke: ${flowD}; stroke-width: 2.2; stroke-dasharray: 1.5 9; stroke-linecap: round; opacity: 0.85; }
    .tag   { font: 400 12.5px ${MONO}; fill: ${mutedD}; }
    .cursor{ fill: ${emD}; animation: curblink 1s steps(1) infinite; }
    ${CURBLINK_KEYFRAMES}
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 2.2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fbf9f3; }
      ${fCss.light}
      .spine { fill: ${emL}; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .cap { fill: ${CV.bronze[1]}; }
      .flag, .note, .tag { fill: ${mutedL}; }
      .prompt, .live, .chip-label, .cursor { fill: ${emL}; }
      .name-lead { fill: ${emL}; }
      .chip { fill: ${emL}; fill-opacity: 0.07; stroke: ${emL}; stroke-opacity: 0.44; }
      .chip-lead { fill: ${CV.bronze[1]}; fill-opacity: 0.10; stroke: ${CV.bronze[1]}; stroke-opacity: 0.48; }
      .chip-label-lead { fill: ${CV.bronze[1]}; }
      .pip { fill: ${emL}; }
      .pip-lead { fill: ${CV.bronze[1]}; }
      .pip-ring { stroke: ${CV.bronze[1]}; stroke-opacity: 0.55; }
      .cmd, .name { fill: ${inkL}; }
      .rail { stroke: ${ruleL}; }
      .flow { stroke: ${flowL}; }
    }
    @media (prefers-reduced-motion: reduce) {
      animate { display: none; }
      .cursor { animation: none; visibility: hidden; }
      .flow { display: none; }
      .pip { opacity: 1; }
    }
  </style>

  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 16, welt: 5.5, idPrefix: "ag", patternId: "agMina", crownInset: 28, crownHalfH: 1.1 })}
  <rect x="${X}" y="1.5" width="${RIGHT - X}" height="2.4" rx="1.2" fill="url(#sweepFwd)" opacity="0.65"/>
  <path d="M16 18 L18 22 V${H - 22} L16 ${H - 18} L14 ${H - 22} V22 Z" class="spine"/>

  ${regDiamond(X + 4, 30, 3.2)}
  <text x="${X + 14}" y="34" class="cap">AGENTIC STACK // MANIFEST</text>
  <text x="${X}" y="60"><tspan class="prompt">&#10095;</tspan><tspan class="cmd" dx="8.4">stack</tspan><tspan class="flag" dx="8.4">--status</tspan><tspan class="live" dx="8.4">live</tspan></text>
  <rect x="${cmdCursorX.toFixed(0)}" y="47" width="8" height="15" rx="1" class="cursor"/>

${rows}

  <text x="${X}" y="${railY - 8}" class="tag">// the loop never sleeps</text>
  <line x1="${X}" y1="${railY}" x2="${RIGHT}" y2="${railY}" class="rail"/>
  <path d="M${X} ${railY} H${RIGHT}" class="flow">
    <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1.6s" repeatCount="indefinite"/>
  </path>
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeThemedPair(OUT, svg);
console.log(`[agents] wrote ${OUT} (${svg.length} bytes)`);
