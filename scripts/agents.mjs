#!/usr/bin/env node
// scripts/agents.mjs
// Generates assets/agents.svg — pure private_CV/final_generic embossed
// stitched-leather architectural workflow & toolchain ledger (matching Page 3's
// Technical Skills & Supporting Modules folios): clean header register,
// alternating ledger rows with whisper stitched seams, restrained enamel jewel
// indicators (double-ringed antique gold for lead harness OMP, Persian turquoise
// for companion tools), Source Sans typography, brass/mineral role badges, and
// a quiet editorial colophon. Zero terminal prompts, zero '//' comments, zero
// blinking cursors or neon effects. Theme-adaptive, reduced-motion safe, zero deps.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  PALETTE,
  SANS,
  SERIF,
  escapeXML,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  minaKhaniPattern,
  regDiamond,
} from "./tokens.mjs";
import { AGENTS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "assets", "agents.svg");

// Exact 860 x 282 viewBox preserved for README layout parity
const W = 860;
const H = 282;
const INNER_X = 6;
const INNER_W = W - 12;
const HEADER_BOTTOM = 46;
const FOOTER_TOP = 248;
const ROW_H = (FOOTER_TOP - HEADER_BOTTOM) / AGENTS.length; // 40.4
const ROLE_X = 166;
const DIVIDER_X = 314;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;
const fCss = folioCSS("ag");

const rows = AGENTS.map((a, i) => {
  const y0 = HEADER_BOTTOM + i * ROW_H;
  const midY = y0 + ROW_H / 2;
  const altBg = i % 2 === 1
    ? `<rect x="${INNER_X + 1}" y="${y0.toFixed(1)}" width="${INNER_W - 2}" height="${ROW_H.toFixed(1)}" class="row-alt"/>`
    : "";
  const seam = i > 0
    ? `<line x1="20" y1="${y0.toFixed(1)}" x2="${W - 20}" y2="${y0.toFixed(1)}" class="inner-seam-line"/><line x1="24" y1="${y0.toFixed(1)}" x2="${W - 24}" y2="${y0.toFixed(1)}" class="inner-seam-stitch"/>`
    : "";

  const seal = a.lead
    ? `<circle cx="34" cy="${midY.toFixed(1)}" r="7.2" fill="none" class="seal-ring-lead"/><circle cx="34" cy="${midY.toFixed(1)}" r="3.4" class="seal-lead"/>`
    : `<circle cx="34" cy="${midY.toFixed(1)}" r="3.4" class="seal"/>`;

  const roleText = a.role.toUpperCase();
  const roleW = Math.max(84, Math.round(roleText.length * 6.8 + 22));
  const roleChip =
    `<rect x="${ROLE_X}" y="${(midY - 10).toFixed(1)}" width="${roleW}" height="20" rx="4.5" class="chip${a.lead ? " chip-lead" : ""}"/>` +
    `<text x="${(ROLE_X + roleW / 2).toFixed(1)}" y="${(midY + 3.5).toFixed(1)}" text-anchor="middle" class="chip-label${a.lead ? " chip-label-lead" : ""}">${escapeXML(roleText)}</text>`;

  return `  <g>
    ${altBg}
    ${seam}
    ${seal}
    <text x="52" y="${(midY + 4.8).toFixed(1)}" class="name${a.lead ? " name-lead" : ""}">${escapeXML(a.name)}</text>
    ${roleChip}
    <line x1="${DIVIDER_X}" y1="${(y0 + 10.5).toFixed(1)}" x2="${DIVIDER_X}" y2="${(y0 + ROW_H - 10.5).toFixed(1)}" class="col-sep"/>
    <text x="${DIVIDER_X + 16}" y="${(midY + 4.2).toFixed(1)}" class="note">${escapeXML(a.note)}</text>
  </g>`;
}).join("\n");

const aria =
  "Agentic workflow and toolchain: the agents and environment I build with. " +
  AGENTS.map((agent) => `${agent.name} (${agent.role}, ${agent.note})`).join("; ") +
  ". Human-directed agency and continuous verification.";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>Agentic engineering toolchain</title>
  <defs>
    ${folioGradientDefs("ag")}
    ${minaKhaniPattern("agMina", "silk-stroke", "silk-dot")}
    <clipPath id="agWellClip"><rect x="${INNER_X}" y="${INNER_X}" width="${INNER_W}" height="${H - 12}" rx="10.5"/></clipPath>
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .hdr-bg { fill: ${CV.turquoise[0]}; fill-opacity: 0.055; }
    .hdr-diamond { fill: ${CV.bannerChampagne}; }
    .hdr-title { font: 700 10.2px ${SANS}; fill: ${CV.bannerChampagne}; letter-spacing: 2.2px; }
    .hdr-meta  { font: 600 9.5px ${SANS}; fill: ${mutedD}; letter-spacing: 1.4px; }
    .row-alt   { fill: #1b2e43; fill-opacity: 0.36; }
    .inner-seam-line   { stroke: ${CV.bannerGold}; stroke-opacity: 0.18; stroke-width: 0.65; }
    .inner-seam-stitch { stroke: ${CV.bannerGold}; stroke-opacity: 0.36; stroke-width: 0.65; stroke-dasharray: 2.4 2.8; stroke-linecap: round; }
    .seal { fill: ${CV.turquoise[0]}; }
    .seal-lead { fill: ${CV.bannerChampagne}; }
    .seal-ring-lead { stroke: ${CV.bannerGold}; stroke-opacity: 0.72; stroke-width: 1; stroke-dasharray: 2.4 2.2; }
    .name { font: 700 14px ${SANS}; fill: ${inkD}; letter-spacing: 0.15px; }
    .name-lead { fill: ${CV.bannerChampagne}; }
    .chip { fill: ${CV.turquoise[0]}; fill-opacity: 0.09; stroke: ${CV.turquoise[0]}; stroke-opacity: 0.44; stroke-width: 0.85; }
    .chip-lead { fill: ${CV.headerGold}; fill-opacity: 0.14; stroke: ${CV.bannerGold}; stroke-opacity: 0.58; }
    .chip-label { font: 700 9.0px ${SANS}; fill: ${CV.turquoise[0]}; letter-spacing: 1.1px; }
    .chip-label-lead { fill: ${CV.bannerChampagne}; }
    .col-sep { stroke: ${CV.bannerGold}; stroke-opacity: 0.30; stroke-width: 0.85; }
    .note { font: 400 12.6px ${SANS}; fill: #cad5e0; }
    .foot-bg { fill: ${CV.bannerGold}; fill-opacity: 0.05; }
    .foot-text { font: italic 500 11.2px ${SERIF}; fill: ${CV.bannerLabel}; letter-spacing: 0.45px; }
    .foot-diamond { fill: ${CV.bannerGold}; opacity: 0.75; }
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 1.8; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fcfaf5; }
      ${fCss.light}
      .hdr-bg { fill: ${CV.turquoiseMid[1]}; fill-opacity: 0.055; }
      .hdr-diamond { fill: ${CV.bronze[1]}; }
      .hdr-title { fill: ${CV.bronze[1]}; }
      .hdr-meta { fill: ${mutedL}; }
      .row-alt { fill: ${CV.parchment}; fill-opacity: 0.72; }
      .inner-seam-line { stroke: #b49a6c; stroke-opacity: 0.28; }
      .inner-seam-stitch { stroke: #9c7e47; stroke-opacity: 0.44; }
      .seal { fill: ${CV.turquoiseMid[1]}; }
      .seal-lead { fill: ${CV.bronze[1]}; }
      .seal-ring-lead { stroke: ${CV.bronze[1]}; stroke-opacity: 0.62; }
      .name { fill: ${CV.pineTeal}; }
      .name-lead { fill: ${CV.lapis[1]}; }
      .chip { fill: ${CV.turquoiseMid[1]}; fill-opacity: 0.07; stroke: ${CV.turquoiseMid[1]}; stroke-opacity: 0.38; }
      .chip-lead { fill: #916400; fill-opacity: 0.085; stroke: #916400; stroke-opacity: 0.44; }
      .chip-label { fill: ${CV.turquoise[1]}; }
      .chip-label-lead { fill: ${CV.bronze[1]}; }
      .col-sep { stroke: #1f6968; stroke-opacity: 0.34; }
      .note { fill: ${CV.primary}; }
      .foot-bg { fill: #916400; fill-opacity: 0.05; }
      .foot-text { fill: ${mutedL}; }
      .foot-diamond { fill: ${CV.bronze[1]}; opacity: 0.72; }
    }
  </style>

  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 15, welt: 5.5, idPrefix: "ag", patternId: "agMina", crownInset: 28, crownHalfH: 1.1 })}

  <g clip-path="url(#agWellClip)">
    <rect x="${INNER_X}" y="${INNER_X}" width="${INNER_W}" height="${HEADER_BOTTOM - INNER_X}" class="hdr-bg"/>
    ${regDiamond(34, 26.5, 3.2, "hdr-diamond")}
    <text x="48" y="30" class="hdr-title">AGENTIC WORKFLOW &amp; TOOLCHAIN</text>
    <text x="828" y="30" text-anchor="end" class="hdr-meta">DAILY ENGINEERING ENVIRONMENT</text>
    <line x1="${INNER_X + 1}" y1="${HEADER_BOTTOM}" x2="${W - INNER_X - 1}" y2="${HEADER_BOTTOM}" class="inner-seam-line"/>
    <line x1="18" y1="${HEADER_BOTTOM}" x2="${W - 18}" y2="${HEADER_BOTTOM}" class="inner-seam-stitch"/>
${rows}
    <rect x="${INNER_X}" y="${FOOTER_TOP}" width="${INNER_W}" height="${H - INNER_X - FOOTER_TOP}" class="foot-bg"/>
    <line x1="${INNER_X + 1}" y1="${FOOTER_TOP}" x2="${W - INNER_X - 1}" y2="${FOOTER_TOP}" class="inner-seam-line"/>
    <line x1="18" y1="${FOOTER_TOP}" x2="${W - 18}" y2="${FOOTER_TOP}" class="inner-seam-stitch"/>
    ${regDiamond(266, 262.5, 2.4, "foot-diamond")}
    <text x="430" y="266.2" text-anchor="middle" class="foot-text">Human-directed agency  &#183;  Continuous verification</text>
    ${regDiamond(594, 262.5, 2.4, "foot-diamond")}
  </g>
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeThemedPair(OUT, svg);
console.log(`[agents] wrote ${OUT} (${svg.length} bytes)`);
