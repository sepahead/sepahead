#!/usr/bin/env node
// scripts/repo-tree.mjs
// Generates assets/repo-tree.svg — pure private_CV/final_generic embossed
// stitched-leather architectural repository ledger (matching Page 3's Supporting
// Modules & Page 4's Research Software folios): clean header register,
// alternating rows with whisper stitched seams, Pine-Teal Source Sans repo
// names, hairline separators, editorial descriptions, and antique-gold star/
// fork badges. Zero terminal prompts, zero blinking cursors, zero '//' comments.
// Theme-adaptive, reduced-motion safe, zero deps.

import { mkdirSync, readFileSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  PALETTE,
  SANS,
  escapeXML,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  minaKhaniPattern,
  regDiamond,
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
        /data-repo="([^"]+)"[^>]*>[\s\S]*?class="badge">(?:&#9733;\s*|forks\s+)([\d,]+)<\/text>/g
      )].map((match) => [match[1], Number(match[2].replace(/,/g, ""))])
    );
    // Backward-compatible fallback for older markup
    if (!published.size) {
      for (const m of committed.matchAll(
        /class="name">([^<]+)<\/text>(?:<[^>]+>)*<text[^>]*class="badge">(?:&#9733;|forks )([\d,]+)<\/text>/g
      )) {
        published.set(m[1], Number(m[2].replace(/,/g, "")));
      }
    }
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
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "sepahead-repo-tree/1.0",
        },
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

// Exact 860 x 258 viewBox preserved for README compatibility
const W = 860;
const H = 258;
const INNER_X = 6;
const INNER_W = W - 12;
const HEADER_BOTTOM = 46;
const ROW_H = 39.5;
const DIVIDER_X = 304;
const BADGE_RIGHT = 828;

const [inkD, inkL] = PALETTE.ink;
const [mutedD, mutedL] = PALETTE.muted;
const fCss = folioCSS("rt");

const rows = REPOS.map((r, i) => {
  const y0 = HEADER_BOTTOM + i * ROW_H;
  const midY = y0 + ROW_H / 2;
  const altBg = i % 2 === 1
    ? `<rect x="${INNER_X + 1}" y="${y0}" width="${INNER_W - 2}" height="${ROW_H}" class="row-alt"/>`
    : "";
  const seam = i > 0
    ? `<line x1="20" y1="${y0}" x2="${W - 20}" y2="${y0}" class="inner-seam-line"/><line x1="24" y1="${y0}" x2="${W - 24}" y2="${y0}" class="inner-seam-stitch"/>`
    : "";

  let badge = "";
  if (r.metric && r.count != null) {
    const label = r.metric === "forks" ? `forks ${r.count}` : `&#9733; ${r.count}`;
    const pw = r.metric === "forks" ? 64 : 46;
    badge =
      `<rect x="${BADGE_RIGHT - pw}" y="${(midY - 10).toFixed(1)}" width="${pw}" height="20" rx="4.5" class="badge-pill"/>` +
      `<text x="${(BADGE_RIGHT - pw / 2).toFixed(1)}" y="${(midY + 3.8).toFixed(1)}" text-anchor="middle" class="badge">${label}</text>`;
  }

  return `  <g data-repo="${escapeXML(r.name)}">
    ${altBg}
    ${seam}
    ${regDiamond(34, midY, 2.8, i % 2 === 0 ? "row-diamond-gold" : "row-diamond-teal")}
    <text x="48" y="${(midY + 4.5).toFixed(1)}" class="name">${escapeXML(r.name)}</text>
    <line x1="${DIVIDER_X}" y1="${(y0 + 10).toFixed(1)}" x2="${DIVIDER_X}" y2="${(y0 + ROW_H - 10).toFixed(1)}" class="col-sep"/>
    <text x="${DIVIDER_X + 16}" y="${(midY + 4.2).toFixed(1)}" class="note">${escapeXML(r.area)}</text>
    ${badge}
  </g>`;
}).join("\n");

const aria =
  "More repositories: an architectural ledger of " + REPOS.length + " public repositories under sepahead. " +
  REPOS.map((r) => {
    const tag = r.metric === "stars" ? ` (${r.count} stars)` : r.metric === "forks" ? ` (forked by ${r.count})` : "";
    return `${r.name}${tag}: ${r.full}.`;
  }).join(" ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <title>More repositories</title>
  <defs>
    ${folioGradientDefs("rt")}
    ${minaKhaniPattern("rtMina", "silk-stroke", "silk-dot")}
    <clipPath id="rtWellClip"><rect x="${INNER_X}" y="${INNER_X}" width="${INNER_W}" height="${H - 12}" rx="10.5"/></clipPath>
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .hdr-bg { fill: ${CV.bannerGold}; fill-opacity: 0.055; }
    .hdr-diamond { fill: ${CV.bannerChampagne}; }
    .hdr-title { font: 700 10.2px ${SANS}; fill: ${CV.bannerChampagne}; letter-spacing: 2.2px; }
    .hdr-meta  { font: 600 9.5px ${SANS}; fill: ${mutedD}; letter-spacing: 1.4px; }
    .row-alt   { fill: #1b2e43; fill-opacity: 0.36; }
    .inner-seam-line   { stroke: ${CV.bannerGold}; stroke-opacity: 0.18; stroke-width: 0.65; }
    .inner-seam-stitch { stroke: ${CV.bannerGold}; stroke-opacity: 0.36; stroke-width: 0.65; stroke-dasharray: 2.4 2.8; stroke-linecap: round; }
    .row-diamond-gold { fill: ${CV.bannerChampagne}; }
    .row-diamond-teal { fill: ${CV.turquoise[0]}; }
    .name  { font: 700 13.8px ${SANS}; fill: ${inkD}; letter-spacing: 0.15px; }
    .col-sep { stroke: ${CV.bannerGold}; stroke-opacity: 0.30; stroke-width: 0.85; }
    .note  { font: 400 12.6px ${SANS}; fill: #cad5e0; }
    .badge-pill { fill: ${CV.headerGold}; fill-opacity: 0.13; stroke: ${CV.bannerGold}; stroke-opacity: 0.48; stroke-width: 0.85; }
    .badge { font: 700 10.5px ${SANS}; fill: ${CV.bannerChampagne}; }
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 1.8; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fcfaf5; }
      ${fCss.light}
      .hdr-bg { fill: #916400; fill-opacity: 0.055; }
      .hdr-diamond { fill: ${CV.bronze[1]}; }
      .hdr-title { fill: ${CV.bronze[1]}; }
      .hdr-meta { fill: ${mutedL}; }
      .row-alt { fill: ${CV.parchment}; fill-opacity: 0.72; }
      .inner-seam-line { stroke: #b49a6c; stroke-opacity: 0.28; }
      .inner-seam-stitch { stroke: #9c7e47; stroke-opacity: 0.44; }
      .row-diamond-gold { fill: ${CV.bronze[1]}; }
      .row-diamond-teal { fill: ${CV.turquoiseMid[1]}; }
      .name { fill: ${CV.pineTeal}; }
      .col-sep { stroke: #1f6968; stroke-opacity: 0.34; }
      .note { fill: ${CV.primary}; }
      .badge-pill { fill: #916400; fill-opacity: 0.075; stroke: #916400; stroke-opacity: 0.40; }
      .badge { fill: ${CV.bronze[1]}; }
    }
  </style>

  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 15, welt: 5.5, idPrefix: "rt", patternId: "rtMina", crownInset: 28, crownHalfH: 1.1 })}

  <g clip-path="url(#rtWellClip)">
    <rect x="${INNER_X}" y="${INNER_X}" width="${INNER_W}" height="${HEADER_BOTTOM - INNER_X}" class="hdr-bg"/>
    ${regDiamond(34, 26.5, 3.2, "hdr-diamond")}
    <text x="48" y="30" class="hdr-title">ADDITIONAL PUBLIC REPOSITORIES</text>
    <text x="${BADGE_RIGHT}" y="30" text-anchor="end" class="hdr-meta">SEPAHEAD  ·  STANDALONE &amp; ARCHIVE</text>
    <line x1="${INNER_X + 1}" y1="${HEADER_BOTTOM}" x2="${W - INNER_X - 1}" y2="${HEADER_BOTTOM}" class="inner-seam-line"/>
    <line x1="18" y1="${HEADER_BOTTOM}" x2="${W - 18}" y2="${HEADER_BOTTOM}" class="inner-seam-stitch"/>
${rows}
  </g>
</svg>
`;

mkdirSync(dirname(OUT), { recursive: true });
writeThemedPair(OUT, svg);
console.log(`[repo-tree] wrote ${OUT} (${svg.length} bytes)`);
