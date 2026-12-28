#!/usr/bin/env node
// scripts/connect.mjs
// Generates assets/connect.svg — pure private_CV/final_generic Page 2 Signature
// & Correspondence Diptych plaque: embossed stitched-leather two-chamber folio
// with the personal calligraphic "SM" monogram in the left chamber, whisper
// vertical stitched seam, and spam-protected editorial correspondence details
// in the right chamber. Zero terminal prompts, zero blinking cursors, zero
// Morning Star / North Star, zero raw harvestable email or mailto strings.
// Theme-adaptive, reduced-motion safe, zero deps.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  PALETTE,
  SANS,
  SERIF,
  SIGNATURE_STROKES,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  girihRosettePattern,
  regDiamond,
} from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "assets", "connect.svg");

const W = 860;
const H = 132;
const INNER_X = 6;
const INNER_W = W - 12;
const CHAMBER_X = 188;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;
const [pomD, pomL] = PALETTE.accents.elsewhere;
const fCss = folioCSS("cn");

// Email rendered visually via split tspan segments and numeric entities so no
// raw harvestable address string ever appears in SVG source or aria attributes.
const EMAIL_PARTS = ["sepmhn", "gmail", "com"];

const sigMarkup = SIGNATURE_STROKES.map(
  (st) =>
    `<path d="${st.d}" fill="none" stroke-width="${st.width}" stroke-linecap="round" stroke-linejoin="round" class="sig-ink"/>`
).join("\n      ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Correspondence: reach Sepehr Mahmoudian via sepmhn [at] gmail [dot] com or sepahead.github.io/sepahead/#contact">
  <title>Correspondence</title>
  <defs>
    ${folioGradientDefs("cn")}
    ${girihRosettePattern("cnGirih", 26, "silk-stroke", "silk-dot")}
    <clipPath id="cnWellClip"><rect x="${INNER_X}" y="${INNER_X}" width="${INNER_W}" height="${H - 12}" rx="10.5"/></clipPath>
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .sig-chamber { fill: ${CV.bannerGold}; fill-opacity: 0.055; }
    .sig-ink { stroke: ${CV.bannerChampagne}; opacity: 0.88; }
    .sig-name { font: italic 500 10.5px ${SERIF}; fill: ${CV.bannerLabel}; letter-spacing: 0.4px; }
    .inner-seam-line   { stroke: ${CV.bannerGold}; stroke-opacity: 0.22; stroke-width: 0.65; }
    .inner-seam-stitch { stroke: ${CV.bannerGold}; stroke-opacity: 0.44; stroke-width: 0.65; stroke-dasharray: 2.4 2.6; stroke-linecap: round; }
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .cap   { font: 700 10px ${SANS}; fill: ${CV.bannerChampagne}; letter-spacing: 2.3px; }
    .loc   { font: 600 9.6px ${SANS}; fill: ${mutedD}; letter-spacing: 1.5px; }
    .field { font: 700 9.5px ${SANS}; fill: ${CV.bannerGold}; letter-spacing: 1.8px; }
    .addr  { font: 700 17.5px ${SANS}; fill: ${inkD}; letter-spacing: 0.3px; }
    .at    { font: 700 17.5px ${SANS}; fill: ${pomD}; }
    .tag   { font: italic 400 12.8px ${SERIF}; fill: #cad5e0; }
    .rule  { stroke: ${CV.bannerGold}; stroke-opacity: 0.24; stroke-width: 0.75; }
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 1.8; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fcfaf5; }
      ${fCss.light}
      .sig-chamber { fill: #916400; fill-opacity: 0.055; }
      .sig-ink { stroke: ${CV.lapis[1]}; opacity: 0.90; }
      .sig-name { fill: ${mutedL}; }
      .inner-seam-line { stroke: #b49a6c; stroke-opacity: 0.32; }
      .inner-seam-stitch { stroke: #9c7e47; stroke-opacity: 0.48; }
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .cap { fill: ${CV.bronze[1]}; }
      .loc { fill: ${mutedL}; }
      .field { fill: ${CV.bronze[1]}; }
      .addr { fill: ${CV.lapis[1]}; }
      .at { fill: ${pomL}; }
      .tag { fill: ${CV.primary}; }
      .rule { stroke: #9c7e47; stroke-opacity: 0.32; }
    }
  </style>

  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 15, welt: 5.5, idPrefix: "cn", patternId: "cnGirih", crownInset: 28, crownHalfH: 1.1 })}

  <g clip-path="url(#cnWellClip)">
    <!-- Left Signature Chamber (matches Page 2 Signature plaque in private_CV) -->
    <rect x="${INNER_X}" y="${INNER_X}" width="${CHAMBER_X - INNER_X}" height="${H - 12}" class="sig-chamber"/>
    <g transform="translate(69 18) scale(0.56)">
      ${sigMarkup}
    </g>
    <text x="97" y="112" text-anchor="middle" class="sig-name">Sepehr Mahmoudian</text>

    <!-- Whisper vertical stitched leather seam -->
    <line x1="${CHAMBER_X}" y1="${INNER_X + 1}" x2="${CHAMBER_X}" y2="${H - INNER_X - 1}" class="inner-seam-line"/>
    <line x1="${CHAMBER_X}" y1="14" x2="${CHAMBER_X}" y2="${H - 14}" class="inner-seam-stitch"/>

    <!-- Right Correspondence Chamber -->
    ${regDiamond(216, 30.5, 3.2)}
    <text x="228" y="34" class="cap">CORRESPONDENCE &amp; COLLABORATION</text>
    <text x="828" y="34" text-anchor="end" class="loc">BERLIN, GERMANY</text>
    <line x1="212" y1="44" x2="828" y2="44" class="rule"/>

    <text x="212" y="75"><tspan class="field">ELECTRONIC MAIL</tspan><tspan class="addr" dx="16">${EMAIL_PARTS[0]}</tspan><tspan class="at">&#64;</tspan><tspan class="addr">${EMAIL_PARTS[1]}</tspan><tspan class="at">&#46;</tspan><tspan class="addr">${EMAIL_PARTS[2]}</tspan></text>
    <text x="212" y="104" class="tag">Always open to foundational research, formal verification, and ambitious engineering problems.</text>
  </g>
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeThemedPair(OUT, svg);
console.log(`[connect] wrote ${OUT} (${svg.length} bytes)`);
