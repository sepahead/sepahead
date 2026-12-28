#!/usr/bin/env node
// scripts/connect.mjs
// Generates assets/connect.svg — Haute-Maroquinerie closing colophon plaque
// ("OPEN CHANNEL // REACH ME") harmonizing with private_CV's Page 2 Signature
// & Portfolio diptych: Prussian Sapphire stitched leather (dark) / Warm
// Alabaster Parchment stitched leather (light) with Girih Rosette silk damask,
// 3-zone metallic crowns, Persian Pomegranate & Satin Brass accents, and zero
// raw harvestable email or mailto strings.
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
  charLen,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  girihRosettePattern,
  regDiamond,
  starSpark,
  sweepDefs,
} from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "assets", "connect.svg");

const W = 860;
const H = 132;
const X = 40;
const RIGHT = 820;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;
const [ruleD, ruleL] = PALETTE.rule;
const [pomD, pomL] = PALETTE.accents.elsewhere;
const [flowD, flowL] = PALETTE.flow;
const fCss = folioCSS("cn");

// Email shown visually via split tspan segments and numeric entities so no raw
// harvestable address string ever appears in SVG source or aria attributes.
const PROMPT = "❯ ";
const EMAIL_PARTS = ["sepmhn", "gmail", "com"];
const EMAIL_LEN = PROMPT.length + "mail ".length + EMAIL_PARTS.join(".").length;
const cursorX = X + charLen("x".repeat(EMAIL_LEN), 16, 0) + 6;
const railY = 114;

const sweepFwd = sweepDefs("sweepFwd", {
  x1from: -120,
  x1to: RIGHT,
  x2from: 0,
  x2to: RIGHT + 120,
  color: CV.bannerChampagne,
  dur: "3.8s",
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Open channel: reach me via sepmhn [at] gmail [dot] com or sepahead.github.io/sepahead/#contact">
  <title>Open channel</title>
  <defs>
    ${folioGradientDefs("cn")}
    ${girihRosettePattern("cnGirih", 26, "silk-stroke", "silk-dot")}
    ${sweepFwd}
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .spine { fill: ${pomD}; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .star-spark { fill: ${CV.bannerChampagne}; color: ${CV.bannerGold}; opacity: 0.42; }
    .cap   { font: 700 10.5px ${SANS}; fill: ${CV.bannerLabel}; letter-spacing: 2.2px; }
    .cmd   { font: 500 16px ${MONO}; fill: ${mutedD}; }
    .addr  { font: 600 16px ${MONO}; fill: ${inkD}; }
    .at    { font: 600 16px ${MONO}; fill: ${pomD}; }
    .prompt{ font: 600 16px ${MONO}; fill: ${CV.bannerChampagne}; }
    .tag   { font: 400 12.5px ${MONO}; fill: ${mutedD}; }
    .rail  { stroke: ${ruleD}; stroke-width: 1; }
    .flow  { fill: none; stroke: ${flowD}; stroke-width: 2.2; stroke-dasharray: 1.5 9; stroke-linecap: round; opacity: 0.85; }
    .cursor{ fill: ${CV.headerGold}; animation: curblink 1s steps(1) infinite; }
    ${CURBLINK_KEYFRAMES}
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 2.2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fbf9f3; }
      ${fCss.light}
      .spine { fill: ${pomL}; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .star-spark { fill: ${CV.bronze[1]}; color: ${CV.bronze[1]}; opacity: 0.34; }
      .cap { fill: ${CV.bronze[1]}; }
      .cmd, .tag { fill: ${mutedL}; }
      .addr { fill: ${inkL}; }
      .at { fill: ${pomL}; }
      .prompt, .cursor { fill: ${CV.bronze[1]}; }
      .rail { stroke: ${ruleL}; }
      .flow { stroke: ${flowL}; }
    }
    @media (prefers-reduced-motion: reduce) {
      animate { display: none; }
      .cursor { animation: none; visibility: hidden; }
      .flow { display: none; }
    }
  </style>

  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 16, welt: 5.5, idPrefix: "cn", patternId: "cnGirih", crownInset: 28, crownHalfH: 1.1 })}
  <rect x="${X}" y="1.5" width="${RIGHT - X}" height="2.4" rx="1.2" fill="url(#sweepFwd)" opacity="0.65"/>
  <path d="M16 18 L18 22 V110 L16 114 L14 110 V22 Z" class="spine"/>
  ${starSpark(804, 62, 18)}

  ${regDiamond(X + 4, 30, 3.2)}
  <text x="${X + 14}" y="34" class="cap">OPEN CHANNEL // REACH ME</text>

  <text x="${X}" y="74"><tspan class="prompt">&#10095;</tspan><tspan class="cmd" dx="9.6">mail</tspan><tspan class="addr" dx="9.6">${EMAIL_PARTS[0]}</tspan><tspan class="at">&#64;</tspan><tspan class="addr">${EMAIL_PARTS[1]}</tspan><tspan class="at">&#46;</tspan><tspan class="addr">${EMAIL_PARTS[2]}</tspan></text>
  <rect x="${cursorX.toFixed(0)}" y="61" width="8" height="17" rx="1" class="cursor"/>

  <text x="${X}" y="97" class="tag">// always open to interesting problems · Berlin, Germany</text>

  <line x1="${X}" y1="${railY}" x2="${RIGHT}" y2="${railY}" class="rail"/>
  <path d="M${X} ${railY} H${RIGHT}" class="flow">
    <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1.6s" repeatCount="indefinite"/>
  </path>
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeThemedPair(OUT, svg);
console.log(`[connect] wrote ${OUT} (${svg.length} bytes)`);
