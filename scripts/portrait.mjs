#!/usr/bin/env node
// scripts/portrait.mjs
// Generates the CV-sourced profile art used by the README and the Pages site:
//   assets/portrait-dark.svg / portrait-light.svg
//     The graded CV portrait in a round gold-ringed medallion.
//   assets/codex-banner-dark.svg / codex-banner-light.svg
//     The five-act CV panorama (neuron -> human/robot hands -> knowledge graph
//     -> Persian scholar with astrolabe) in a rounded theme-adaptive band.
// Both embed the local raster source as a data URI so the SVGs stay standalone
// and render inside <img> on GitHub with no external request.
// Zero deps. Run: `node scripts/portrait.mjs`.
// Sources (copied from private_CV/final_generic): assets/portrait.jpg (from
// cut_casualformal_graded.png) and assets/profile-codex.jpg (profile_codex.jpg).

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeThemedPair } from "./theme-split.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "assets");

const portraitPath = resolve(ASSETS, "portrait.jpg");
const codexPath = resolve(ASSETS, "profile-codex.jpg");
for (const p of [portraitPath, codexPath]) {
  if (!existsSync(p)) throw new Error(`missing source image: ${p}`);
}
const portraitUri = `data:image/jpeg;base64,${readFileSync(portraitPath).toString("base64")}`;
const codexUri = `data:image/jpeg;base64,${readFileSync(codexPath).toString("base64")}`;

// ---------------------------------------------------------------------------
// Portrait medallion (124 x 124): circular CV portrait, gold ring, quiet halo.
// ---------------------------------------------------------------------------
function portraitSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124 124" width="124" height="124" role="img" aria-label="Portrait of Sepehr Mahmoudian in a gold-ringed medallion">
  <defs>
    <clipPath id="pClip"><circle cx="62" cy="62" r="50"/></clipPath>
    <linearGradient id="pGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f3d58a"/>
      <stop offset="0.5" stop-color="#c9963c"/>
      <stop offset="1" stop-color="#8a5a1c"/>
    </linearGradient>
    <linearGradient id="pGoldLight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b07a2a"/>
      <stop offset="1" stop-color="#6b4312"/>
    </linearGradient>
    <radialGradient id="pHalo" cx="50%" cy="50%" r="50%">
      <stop offset="0.62" stop-color="#58a6ff" stop-opacity="0.20"/>
      <stop offset="1" stop-color="#58a6ff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="62" cy="62" r="60" fill="url(#pHalo)" class="halo"/>
  <circle cx="62" cy="62" r="56" fill="#0d1117" class="seat"/>
  <image href="${portraitUri}" x="12" y="12" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#pClip)"/>
  <circle cx="62" cy="62" r="50" fill="none" stroke="#0d1117" stroke-opacity="0.55" stroke-width="1"/>
  <circle cx="62" cy="62" r="55.5" fill="none" stroke="url(#pGold)" stroke-width="2.2" class="ring"/>
  <circle cx="62" cy="62" r="51.5" fill="none" stroke="url(#pGold)" stroke-opacity="0.45" stroke-width="0.8" class="ring"/>
  <g stroke="url(#pGold)" stroke-width="1.4" stroke-linecap="round" class="ticks">
    <path d="M62 2.8v6"/>
    <path d="M62 115.2v6"/>
    <path d="M2.8 62h6"/>
    <path d="M115.2 62h6"/>
  </g>
  <style>
    @media (prefers-color-scheme: light) {
      .ring, .ticks { stroke: url(#pGoldLight); }
      .halo { opacity: 0.55; }
      .seat { fill: #ffffff; }
    }
  </style>
</svg>
`;
}

// ---------------------------------------------------------------------------
// Codex banner (820 x 126): CV panorama in a rounded band, theme-adaptive.
// ---------------------------------------------------------------------------
function codexBannerSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 126" width="820" height="126" role="img" aria-label="Profile codex: a pyramidal neuron reaches toward a human hand and a robot hand that meet over a knowledge graph and astrolabe, beside a Pre-Islamic Persian scholar at a carved study table of scrolls">
  <defs>
    <clipPath id="cClip"><rect x="0.5" y="0.5" width="819" height="125" rx="14"/></clipPath>
    <linearGradient id="cFade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f4eddf" stop-opacity="0.95"/>
      <stop offset="0.12" stop-color="#f4eddf" stop-opacity="0"/>
      <stop offset="0.88" stop-color="#f4eddf" stop-opacity="0"/>
      <stop offset="1" stop-color="#f4eddf" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="cWarm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b07a2a" stop-opacity="0.10"/>
      <stop offset="0.45" stop-color="#b07a2a" stop-opacity="0"/>
      <stop offset="1" stop-color="#1e4f74" stop-opacity="0.10"/>
    </linearGradient>
    <linearGradient id="cRim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c9963c" stop-opacity="0.25"/>
      <stop offset="0.5" stop-color="#c9963c" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#c9963c" stop-opacity="0.25"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="819" height="125" rx="14" fill="#f4eddf" class="panel"/>
  <g clip-path="url(#cClip)">
    <image href="${codexUri}" x="0" y="0" width="820" height="126" preserveAspectRatio="xMidYMid slice"/>
    <rect x="0" y="0" width="820" height="126" fill="url(#cWarm)"/>
    <rect x="0" y="0" width="820" height="126" fill="url(#cFade)"/>
  </g>
  <rect x="0.5" y="0.5" width="819" height="125" rx="14" fill="none" stroke="url(#cRim)" stroke-width="1.1" class="rim"/>
  <g fill="none" stroke="#b8862f" stroke-opacity="0.65" stroke-width="1.1" class="corners">
    <path d="M14 22V14h8"/>
    <path d="M806 22V14h-8"/>
    <path d="M14 104v8h8"/>
    <path d="M806 104v8h-8"/>
  </g>
  <style>
    @media (prefers-color-scheme: light) {
      .panel { fill: #ffffff; }
      .rim { stroke: #b07a2a; stroke-opacity: 0.55; }
    }
  </style>
</svg>
`;
}

writeThemedPair(resolve(ASSETS, "portrait.svg"), portraitSvg());
writeThemedPair(resolve(ASSETS, "codex-banner.svg"), codexBannerSvg());
console.log("[portrait] wrote portrait-{dark,light}.svg and codex-banner-{dark,light}.svg");
