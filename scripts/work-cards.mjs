#!/usr/bin/env node
// scripts/work-cards.mjs
// Generates one self-contained Haute-Maroquinerie embossed-leather stitched
// folio SVG per project: assets/work-card-<slug>.svg.
// Mirrors private_CV's Page 3 portfolio architecture: raised leather welt,
// 28-SPI couture saddle stitching, blind-debossed inner well, quiet per-project
// Persian carpet silk watermark (Madakhel / Girih Diamond / Chahar-Bagh /
// Mina-Khani / Girih Rosette), 3-zone Art Deco metallic crowns (Antique Bronze /
// Prussian Sapphire-Teal / Satin Champagne-Gold), faceted accent spine, brass-
// rimmed status badge, and stitched bottom capability plinth.
// Theme-adaptive (prefers-color-scheme), reduced-motion safe, zero deps.

import { mkdirSync, readFileSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS } from "./data.mjs";
import {
  CV,
  MONO,
  SANS,
  escapeXML,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  projectMotifPattern,
  regDiamond,
} from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = resolve(__dirname, "..", "assets");
if (process.argv.slice(2).some((argument) => argument !== "--offline")) {
  throw new Error("usage: node scripts/work-cards.mjs [--offline]");
}
const OFFLINE = process.argv.includes("--offline");

const projects = PROJECTS;

// ---------------------------------------------------------------------------
// Hydrate live GitHub stars (or preserve committed counts offline).
// ---------------------------------------------------------------------------
async function hydrateStars(list) {
  for (const p of list) {
    if (p.private || p.phase || p.dataset || !p.repo) continue;
    try {
      const committed = readFileSync(
        resolve(ASSETS_DIR, `work-card-${p.slug}-dark.svg`),
        "utf8"
      ).match(/class="badge c0">([\d,]+)<\/text>/);
      if (committed) {
        const published = Number(committed[1].replace(/,/g, ""));
        if (Number.isFinite(published)) p.stars = published;
      }
    } catch {
      // First generation fallback
    }
  }

  if (OFFLINE) return;
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
  if (!token) {
    console.warn("[work-cards] no token; using published/baked-in star counts.");
    return;
  }
  for (const p of list) {
    if (p.private || p.phase || !p.repo) continue;
    try {
      const res = await fetch(`https://api.github.com/repos/${p.repo}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "sepahead-work-cards/1.0",
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (typeof json.stargazers_count === "number") {
        if (json.stargazers_count !== p.stars) {
          console.log(`[work-cards] ${p.repo}: ${p.stars} -> ${json.stargazers_count} stars`);
        }
        p.stars = json.stargazers_count;
      }
    } catch (e) {
      throw new Error(
        `[work-cards] star fetch failed for ${p.repo} (${e.message}); ` +
          "refusing to overwrite published counts"
      );
    }
  }
}
await hydrateStars(projects);

// ---------------------------------------------------------------------------
// Hydrate all-time Hugging Face downloads (or preserve committed floor).
// ---------------------------------------------------------------------------
async function hydrateDownloads(list) {
  for (const p of list) {
    if (!p.hf) continue;
    for (const candidate of ["work-card-atlas-datasets-dark.svg", `work-card-${p.slug}-dark.svg`]) {
      try {
        const svgText = readFileSync(resolve(ASSETS_DIR, candidate), "utf8");
        const committed =
          svgText.match(/data-metric="downloads"[^>]*>([\d,]+)<\/text>/) ||
          svgText.match(/class="badge c0">([\d,]+)<\/text>/);
        if (committed) {
          const prev = Number(committed[1].replace(/,/g, ""));
          if (Number.isFinite(prev) && prev > (p.downloads ?? 0)) p.downloads = prev;
        }
      } catch {
        // First generation fallback
      }
    }
    if (OFFLINE) continue;
    try {
      const res = await fetch(
        `https://huggingface.co/api/datasets/${encodeURIComponent(p.hf).replace(/%2F/g, "/")}?expand[]=downloadsAllTime`,
        { headers: { "User-Agent": "sepahead-work-cards/1.0" } }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (typeof json.downloadsAllTime === "number") {
        const floor = p.downloads ?? 0;
        if (json.downloadsAllTime < floor) {
          console.warn(
            `[work-cards] ${p.hf}: API returned ${json.downloadsAllTime} below ` +
              `the published all-time floor ${floor}; keeping ${floor}.`
          );
        } else if (json.downloadsAllTime !== floor) {
          console.log(
            `[work-cards] ${p.hf}: ${floor} -> ${json.downloadsAllTime} all-time downloads`
          );
          p.downloads = json.downloadsAllTime;
        }
      }
    } catch (e) {
      console.warn(`[work-cards] HF downloads fetch failed for ${p.hf} (${e.message}); keeping ${p.downloads}.`);
    }
  }
}
await hydrateDownloads(projects);

// ---------------------------------------------------------------------------
// Geometry (preserved 1:1 with README table embeds: 395x150, 820x132, 820x52).
// ---------------------------------------------------------------------------
const CARD_W = 393;
const CARD_H = 150;
const PAD_X = 1;
const SVG_W = CARD_W + 2 * PAD_X; // 395
const SVG_H = CARD_H;             // 150

const ROW_W = 816;
const ROW_H = 48;
const ROW_PAD_X = 2;
const ROW_PAD_Y = 2;
const ROW_SVG_W = ROW_W + 2 * ROW_PAD_X; // 820
const ROW_SVG_H = ROW_H + 2 * ROW_PAD_Y; // 52

const WIDE_W = 816;
const WIDE_H = 128;
const WIDE_SVG_W = WIDE_W + 2 * ROW_PAD_X; // 820
const WIDE_SVG_H = WIDE_H + 2 * ROW_PAD_Y; // 132

const SPINE_W = 3.6;
const PADL = 22;
const PADR = 18;
const TITLE_Y = 36;
const DESC_TOP = 61;
const DESC_LH = 16.5;
const DESC_PX = 7.0;
const CHIP_H = 21;

// Greedy word-wrap to a pixel budget.
function wrap(text, widthPx, maxLines) {
  const max = Math.floor(widthPx / DESC_PX);
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (trial.length <= max || !cur) cur = trial;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last.length > max - 1 && last.includes(" ")) last = last.replace(/\s+\S+$/, "");
    lines[maxLines - 1] = last.replace(/[\s.,;:]+$/, "") + "…";
  }
  return lines;
}

function richDesc(line) {
  const SUB =
    "I" +
    '<tspan baseline-shift="-22%" font-size="9">sx</tspan>' +
    '<tspan baseline-shift="0">​</tspan>';
  return escapeXML(line).replace(/I_sx/g, SUB);
}

function lock(x, y, scale, cls) {
  return (
    `<g transform="translate(${x} ${y}) scale(${scale})">` +
    `<path d="M2 6 V4.4 a4 4 0 0 1 8 0 V6" fill="none" class="glyph-stroke ${cls}" stroke-width="1.6"/>` +
    `<rect x="0" y="6" width="12" height="9" rx="1.6" class="glyph-fill ${cls}"/></g>`
  );
}

function datasetPlates(cx, cy, cls) {
  const hw = 4.6, hh = 2.4, dy = 3.1, op = [0.22, 0.34, 0.48];
  return [-dy, 0, dy]
    .map((o, i) => {
      const c = cy + o;
      const pts =
        `${cx.toFixed(1)},${(c - hh).toFixed(1)} ${(cx + hw).toFixed(1)},${c.toFixed(1)} ` +
        `${cx.toFixed(1)},${(c + hh).toFixed(1)} ${(cx - hw).toFixed(1)},${c.toFixed(1)}`;
      return `<polygon points="${pts}" class="glyph-fill glyph-stroke ${cls}" fill-opacity="${op[i]}" stroke-width="1" stroke-linejoin="round"/>`;
    })
    .join("");
}

function downloadGlyph(cx, cy, cls) {
  return (
    `<g class="glyph-stroke ${cls}" fill="none" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M${(cx - 4.2).toFixed(1)} ${(cy + 3.8).toFixed(1)} h8.4"/>` +
    `<path d="M${cx.toFixed(1)} ${(cy - 4.8).toFixed(1)} v6.2"/>` +
    `<path d="M${(cx - 2.8).toFixed(1)} ${(cy - 1).toFixed(1)} L${cx.toFixed(1)} ${(cy + 1.5).toFixed(1)} L${(cx + 2.8).toFixed(1)} ${(cy - 1).toFixed(1)}"/>` +
    `</g>`
  );
}

function star(cx, cy, r, cls) {
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const aO = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const aI = aO + Math.PI / 5;
    pts.push(`${(cx + r * Math.cos(aO)).toFixed(1)},${(cy + r * Math.sin(aO)).toFixed(1)}`);
    pts.push(`${(cx + r * 0.42 * Math.cos(aI)).toFixed(1)},${(cy + r * 0.42 * Math.sin(aI)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" class="glyph-fill ${cls}"/>`;
}

// ---------------------------------------------------------------------------
// Build one flagship 2×2 folio card (395 × 150).
// ---------------------------------------------------------------------------
function buildCard(p) {
  const x = PAD_X;
  const y = 0;
  const cls = "c0";
  const gid = "wash0";
  const patternId = `motif-${p.slug}`;

  const spineX = PAD_X + 10.5;
  const spineY1 = 16;
  const spineY2 = CARD_H - 41;
  const hintDefs = p.hint
    ? `<linearGradient id="spine0" gradientUnits="userSpaceOnUse" x1="${spineX}" y1="${spineY1}" x2="${spineX}" y2="${spineY2}"><stop offset="0%" stop-color="${p.accent}"/><stop offset="100%" stop-color="${p.hint}"/></linearGradient>` +
      `<linearGradient id="spine0L" gradientUnits="userSpaceOnUse" x1="${spineX}" y1="${spineY1}" x2="${spineX}" y2="${spineY2}"><stop offset="0%" stop-color="${p.light}"/><stop offset="100%" stop-color="${p.hintLight || p.hint}"/></linearGradient>` +
      `<radialGradient id="wash1" cx="95%" cy="10%" r="90%"><stop offset="0%" stop-color="${p.hint}" stop-opacity="0.14"/><stop offset="60%" stop-color="${p.hint}" stop-opacity="0"/></radialGradient>`
    : "";

  const gradDef =
    `${folioGradientDefs("wc")}
    ${projectMotifPattern(p.slug, patternId, "silk-stroke", "silk-dot")}
    <radialGradient id="${gid}" cx="10%" cy="6%" r="105%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.16"/>
      <stop offset="55%" stop-color="${p.grad}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${p.grad}" stop-opacity="0"/>
    </radialGradient>
    ${hintDefs}`;

  // Status pill badge (top-right): embossed brass/jewel pill cradling exact
  // class="badge c0"> text for hydrateStars & discoverability.test.mjs.
  let badge = "";
  const bx = x + CARD_W - PADR;
  const pillY = y + 15;
  const pillH = 22;
  if (p.private) {
    const pw = 80;
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="6" class="badge-pill ${cls}"/>` +
      lock(bx - 19, pillY + 5, 0.72, cls) +
      `<text x="${bx - 24}" y="${pillY + 15}" text-anchor="end" class="badge ${cls}">private</text>`;
  } else if (p.phase) {
    const pw = Math.round(p.phase.length * 7.4 + 38);
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="6" class="badge-pill ${cls}"/>` +
      `<circle cx="${bx - 13}" cy="${pillY + 11}" r="4.5" fill="none" stroke-width="1.35" class="glyph-stroke ${cls}"/>` +
      `<circle cx="${bx - 13}" cy="${pillY + 11}" r="1.5" class="glyph-fill ${cls}"/>` +
      `<text x="${bx - 23}" y="${pillY + 15}" text-anchor="end" class="badge ${cls}">${escapeXML(p.phase)}</text>`;
  } else if (p.dataset) {
    const pw = 86;
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="6" class="badge-pill ${cls}"/>` +
      datasetPlates(bx - 12, pillY + 11, cls) +
      `<text x="${bx - 22}" y="${pillY + 15}" text-anchor="end" class="badge ${cls}">dataset</text>`;
  } else if (p.stars != null) {
    const sTxt = String(p.stars);
    const pw = Math.max(48, Math.round(sTxt.length * 8 + 30));
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="6" class="badge-pill ${cls}"/>` +
      star(bx - 12, pillY + 11, 5.4, cls) +
      `<text x="${bx - 22}" y="${pillY + 15}" text-anchor="end" class="badge ${cls}">${sTxt}</text>`;
  }

  const titleMaxPx = CARD_W - PADL - PADR - 88;
  const title = `<text x="${x + PADL}" y="${y + TITLE_Y}" class="title ${cls}" textLength="${Math.min(p.name.length * 13, titleMaxPx)}" lengthAdjust="spacingAndGlyphs">${escapeXML(p.name)}</text>`;

  // Refined accent bar + satin-brass micro-diamond
  const rule =
    `<rect x="${x + PADL}" y="${y + TITLE_Y + 6.5}" width="40" height="2" rx="1" class="rule ${cls}"/>` +
    regDiamond(x + PADL + 47, y + TITLE_Y + 7.5, 2.5, "rule-diamond");

  const descW = CARD_W - PADL - PADR;
  const lines = wrap(p.desc, descW, 3);
  const desc = lines
    .map((ln, k) => `<text x="${x + PADL}" y="${y + DESC_TOP + k * DESC_LH}" class="desc">${richDesc(ln)}</text>`)
    .join("\n    ");

  // Plinth seam separating body from bottom capability strip
  const plinthY = y + CARD_H - 35;
  const plinthBg = `<path d="M${x + 5.5} ${plinthY} H${x + CARD_W - 5.5} V${y + CARD_H - 12} Q${x + CARD_W - 5.5} ${y + CARD_H - 5.5} ${x + CARD_W - 12} ${y + CARD_H - 5.5} H${x + 12} Q${x + 5.5} ${y + CARD_H - 5.5} ${x + 5.5} ${y + CARD_H - 12} Z" class="plinth-bg ${cls}"/>`;
  const plinthSeam =
    `<line x1="${x + 7}" y1="${plinthY}" x2="${x + CARD_W - 7}" y2="${plinthY}" class="inner-seam-line"/>` +
    `<line x1="${x + 11}" y1="${plinthY}" x2="${x + CARD_W - 11}" y2="${plinthY}" class="inner-seam-stitch"/>`;

  // Stack chips seated cleanly inside the plinth band
  let cx = x + PADL;
  const chipY = plinthY + 5;
  const chips = p.stack
    .map((s) => {
      const w = Math.round(s.length * 5.8 + 11);
      const el =
        `<g><rect x="${cx}" y="${chipY}" width="${w}" height="${CHIP_H}" rx="5" class="chip ${cls}"/>` +
        `<text x="${cx + w / 2}" y="${chipY + 14}" text-anchor="middle" class="chip-label ${cls}">${escapeXML(s)}</text></g>`;
      cx += w + 5;
      return el;
    })
    .join("\n    ");

  const fmtNum = (n) => Number(n).toLocaleString("en-US");
  const dl =
    p.dataset && p.downloads != null
      ? downloadGlyph(x + CARD_W - PADR - 6, chipY + 10, cls) +
        `<text x="${x + CARD_W - PADR - 16}" y="${chipY + 14.5}" text-anchor="end" class="badge ${cls}">${fmtNum(p.downloads)}</text>`
      : "";

  // Faceted Art Deco obelisk accent spine inside the debossed inner well
  const spineD = `M${spineX} ${spineY1} L${spineX + SPINE_W / 2} ${spineY1 + 4} V${spineY2 - 4} L${spineX} ${spineY2} L${spineX - SPINE_W / 2} ${spineY2 - 4} V${spineY1 + 4} Z`;
  const spine = p.hint
    ? `<path d="${spineD}" class="spine-fill spine-dark" fill="url(#spine0)"/>
    <path d="${spineD}" class="spine-fill spine-light" fill="url(#spine0L)"/>`
    : `<path d="${spineD}" class="spine-fill ${cls}"/>`;

  const sheenWash = p.hint
    ? `\n    <rect x="${x + 5}" y="${y + 5}" width="${CARD_W - 10}" height="${CARD_H - 10}" rx="9" fill="url(#wash1)" class="wash wash-sheen"/>`
    : "";

  const body = `  <g class="card-group">
    ${folioFrameMarkup({ x: x + 0.5, y: y + 0.5, w: CARD_W - 1, h: CARD_H - 1, rx: 14, welt: 5, idPrefix: "wc", patternId, crownInset: 20, crownHalfH: 1.05 })}
    <rect x="${x + 5.5}" y="${y + 5.5}" width="${CARD_W - 11}" height="${CARD_H - 11}" rx="9" fill="url(#${gid})" class="wash"/>${sheenWash}
    ${plinthBg}
    ${plinthSeam}
    ${spine}
    ${title}
    ${rule}
    ${badge}
    ${desc}
    ${chips}${dl ? `\n    ${dl}` : ""}
  </g>`;

  return { gradDef, body, width: SVG_W, height: SVG_H };
}

// ---------------------------------------------------------------------------
// Build one compact supporting-module ledger row (820 × 52).
// Mirrors private_CV's Page 3 Supporting Modules stitched ledger.
// ---------------------------------------------------------------------------
function buildCompactRow(p) {
  const x = ROW_PAD_X;
  const y = ROW_PAD_Y;
  const cls = "c0";
  const gid = "wash0";
  const patternId = `motif-${p.slug}`;
  const gradDef =
    `${folioGradientDefs("wc")}
    ${projectMotifPattern("ncp", patternId, "silk-stroke", "silk-dot")}
    <linearGradient id="${gid}" x1="0%" y1="50%" x2="36%" y2="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${p.grad}" stop-opacity="0"/>
    </linearGradient>`;

  let badge = "";
  const bx = x + ROW_W - 16;
  const midY = y + ROW_H / 2;
  if (p.private) {
    const pw = 76;
    badge =
      `<rect x="${bx - pw}" y="${midY - 10.5}" width="${pw}" height="21" rx="5.5" class="badge-pill ${cls}"/>` +
      lock(bx - 18, midY - 5.5, 0.7, cls) +
      `<text x="${bx - 23}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">private</text>`;
  } else if (p.phase) {
    const pw = Math.round(p.phase.length * 7.4 + 36);
    badge =
      `<rect x="${bx - pw}" y="${midY - 10.5}" width="${pw}" height="21" rx="5.5" class="badge-pill ${cls}"/>` +
      `<circle cx="${bx - 12}" cy="${midY}" r="4.2" fill="none" stroke-width="1.35" class="glyph-stroke ${cls}"/>` +
      `<circle cx="${bx - 12}" cy="${midY}" r="1.4" class="glyph-fill ${cls}"/>` +
      `<text x="${bx - 22}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">${escapeXML(p.phase)}</text>`;
  } else if (p.stars != null) {
    const sTxt = String(p.stars);
    const pw = Math.max(46, Math.round(sTxt.length * 7.8 + 28));
    badge =
      `<rect x="${bx - pw}" y="${midY - 10.5}" width="${pw}" height="21" rx="5.5" class="badge-pill ${cls}"/>` +
      star(bx - 12, midY, 5.2, cls) +
      `<text x="${bx - 21}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">${sTxt}</text>`;
  }

  const spineX = x + 9;
  const spine = `<path d="M${spineX} ${y + 9} L${spineX + 1.8} ${y + 12.5} V${y + ROW_H - 12.5} L${spineX} ${y + ROW_H - 9} L${spineX - 1.8} ${y + ROW_H - 12.5} V${y + 12.5} Z" class="spine-fill ${cls}"/>`;
  const seal = regDiamond(x + 21, midY, 3.2, `glyph-fill ${cls}`);
  const title = `<text x="${x + 31}" y="${midY + 4.5}" class="row-title ${cls}">${escapeXML(p.name)}</text>`;
  const divider = `<line x1="${x + 136}" y1="${y + 12}" x2="${x + 136}" y2="${y + ROW_H - 12}" class="row-divider"/>`;
  const lines = wrap(p.desc, 565, 1);
  const desc = `<text x="${x + 150}" y="${midY + 4}" class="desc">${richDesc(lines[0])}</text>`;

  const body = `  <g class="card-group">
    ${folioFrameMarkup({ x: x + 0.5, y: y + 0.5, w: ROW_W - 1, h: ROW_H - 1, rx: 10, welt: 3.5, idPrefix: "wc", patternId, bottomCrown: false, crownInset: 24, crownHalfH: 0.85 })}
    <rect x="${x + 4}" y="${y + 4}" width="${ROW_W - 8}" height="${ROW_H - 8}" rx="6.5" fill="url(#${gid})" class="wash"/>
    ${spine}
    ${seal}
    ${title}
    ${divider}
    ${desc}
    ${badge}
  </g>`;

  return { gradDef, body, width: ROW_SVG_W, height: ROW_SVG_H };
}

// ---------------------------------------------------------------------------
// Build the merged full-width synthetic-3D datasets showcase (820 × 132).
// ---------------------------------------------------------------------------
function buildMergedDatasetCard(datasets) {
  const x = ROW_PAD_X;
  const y = ROW_PAD_Y;
  const cls = "c0";
  const gid = "wash0";
  const accent = "#c99be8";
  const light = "#683666";
  const grad = "#23172d";
  const totalStars = datasets.reduce((sum, d) => sum + (d.stars ?? 0), 0);
  const totalDownloads = datasets.reduce((sum, d) => sum + (d.downloads ?? 0), 0);
  const fmtNum = (n) => Number(n).toLocaleString("en-US");
  const titleText = "cobot-atlas · relief-atlas";
  const descText =
    "Synthetic 3D pipelines & datasets: Cobot Atlas pairs a Python generator with 2,008 MIT robotics assets (HF & Zenodo DOIs); Relief Atlas builds a 10,079-item QA-gated disaster-relief mesh & splat manifest.";
  const tags = ["Synthetic Data", "Data Pipelines", "3D Meshes & Splats", "Embodied Agents / VLA", "Robotics"];

  const gradDef =
    `${folioGradientDefs("wc")}
    ${projectMotifPattern("atlas-datasets", "motif-atlas", "silk-stroke", "silk-dot")}
    <radialGradient id="${gid}" cx="12%" cy="10%" r="110%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="55%" stop-color="${grad}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${grad}" stop-opacity="0"/>
    </radialGradient>`;

  // Twin jewel badge cluster (datasets + stars + HF downloads) in brass-rimmed pills
  const bx = x + WIDE_W - PADR;
  const pillY = y + 14;
  const pillH = 22;
  const dlStr = fmtNum(totalDownloads);
  const dlPw = Math.round(dlStr.length * 7.6 + 34);
  const starStr = String(totalStars);
  const starPw = Math.max(48, Math.round(starStr.length * 7.8 + 30));
  const dsPw = 92;

  const dlX = bx;
  const starX = dlX - dlPw - 8;
  const dsX = starX - starPw - 8;

  const badge =
    `<rect x="${dlX - dlPw}" y="${pillY}" width="${dlPw}" height="${pillH}" rx="6" class="badge-pill-teal"/>` +
    downloadGlyph(dlX - 12, pillY + 11, "dl-glyph") +
    `<text x="${dlX - 23}" y="${pillY + 15}" text-anchor="end" data-metric="downloads" class="badge dl-text">${dlStr}</text>` +
    `<rect x="${starX - starPw}" y="${pillY}" width="${starPw}" height="${pillH}" rx="6" class="badge-pill-gold"/>` +
    star(starX - 12, pillY + 11, 5.3, "star-glyph") +
    `<text x="${starX - 23}" y="${pillY + 15}" text-anchor="end" data-metric="stars" class="badge star-text">${starStr}</text>` +
    `<rect x="${dsX - dsPw}" y="${pillY}" width="${dsPw}" height="${pillH}" rx="6" class="badge-pill ${cls}"/>` +
    datasetPlates(dsX - 13, pillY + 11, cls) +
    `<text x="${dsX - 24}" y="${pillY + 15}" text-anchor="end" class="badge ${cls}">datasets</text>`;

  // Twin cobalt (cobot-atlas) & ruby (relief-atlas) registration diamonds flanking title rule
  const title = `<text x="${x + PADL}" y="${y + 33}" class="title ${cls}">${escapeXML(titleText)}</text>`;
  const rule =
    `<rect x="${x + PADL}" y="${y + 40}" width="52" height="2" rx="1" class="rule ${cls}"/>` +
    `<polygon points="${x + PADL + 60},${y + 38.5} ${x + PADL + 62.5},${y + 41} ${x + PADL + 60},${y + 43.5} ${x + PADL + 57.5},${y + 41}" fill="#60a5fa"/>` +
    `<polygon points="${x + PADL + 68},${y + 38.5} ${x + PADL + 70.5},${y + 41} ${x + PADL + 68},${y + 43.5} ${x + PADL + 65.5},${y + 41}" fill="#e06c88"/>`;

  const lines = wrap(descText, WIDE_W - PADL - PADR, 2);
  const desc = lines
    .map((ln, k) => `<text x="${x + PADL}" y="${y + 60 + k * 16.5}" class="desc">${richDesc(ln)}</text>`)
    .join("\n    ");

  const plinthY = y + WIDE_H - 34;
  const plinthBg = `<path d="M${x + 5.5} ${plinthY} H${x + WIDE_W - 5.5} V${y + WIDE_H - 12} Q${x + WIDE_W - 5.5} ${y + WIDE_H - 5.5} ${x + WIDE_W - 12} ${y + WIDE_H - 5.5} H${x + 12} Q${x + 5.5} ${y + WIDE_H - 5.5} ${x + 5.5} ${y + WIDE_H - 12} Z" class="plinth-bg ${cls}"/>`;
  const plinthSeam =
    `<line x1="${x + 7}" y1="${plinthY}" x2="${x + WIDE_W - 7}" y2="${plinthY}" class="inner-seam-line"/>` +
    `<line x1="${x + 11}" y1="${plinthY}" x2="${x + WIDE_W - 11}" y2="${plinthY}" class="inner-seam-stitch"/>`;

  let cx = x + PADL;
  const chipY = plinthY + 5;
  const chips = tags
    .map((s) => {
      const w = Math.round(s.length * 6.3 + 14);
      const el =
        `<g><rect x="${cx}" y="${chipY}" width="${w}" height="${CHIP_H}" rx="5" class="chip ${cls}"/>` +
        `<text x="${cx + w / 2}" y="${chipY + 14}" text-anchor="middle" class="chip-label ${cls}">${escapeXML(s)}</text></g>`;
      cx += w + 7;
      return el;
    })
    .join("\n    ");

  const spineX = x + 10.5;
  const spine = `<path d="M${spineX} ${y + 15} L${spineX + 1.8} ${y + 19} V${plinthY - 9} L${spineX} ${plinthY - 5} L${spineX - 1.8} ${plinthY - 9} V${y + 19} Z" class="spine-fill ${cls}"/>`;

  const body = `  <g class="card-group">
    ${folioFrameMarkup({ x: x + 0.5, y: y + 0.5, w: WIDE_W - 1, h: WIDE_H - 1, rx: 14, welt: 5, idPrefix: "wc", patternId: "motif-atlas", crownInset: 26, crownHalfH: 1.05 })}
    <rect x="${x + 5.5}" y="${y + 5.5}" width="${WIDE_W - 11}" height="${WIDE_H - 11}" rx="9" fill="url(#${gid})" class="wash"/>
    ${plinthBg}
    ${plinthSeam}
    ${spine}
    ${title}
    ${rule}
    ${badge}
    ${desc}
    ${chips}
  </g>`;

  const aria = `${titleText} (datasets, ${totalStars} stars, ${dlStr} all-time Hugging Face downloads): ${descText}`;
  return {
    gradDef,
    body,
    width: WIDE_SVG_W,
    height: WIDE_SVG_H,
    aria,
    palette: { accent, light },
  };
}

// ---------------------------------------------------------------------------
// Per-card accent CSS (dark + light).
// ---------------------------------------------------------------------------
function accentRules(p) {
  const dark =
    `.c0.title, .c0.row-title { fill: ${p.hint || p.accent}; } ` +
    `.c0.rule { fill: ${p.accent}; } ` +
    `.c0.spine-fill { fill: ${p.accent}; } ` +
    `.c0.badge { fill: ${p.accent}; } ` +
    `.c0.badge-pill { fill: ${p.accent}; fill-opacity: 0.11; stroke: ${p.accent}; stroke-opacity: 0.44; stroke-width: 0.9; } ` +
    `.c0.plinth-bg { fill: ${p.accent}; fill-opacity: 0.055; } ` +
    `.c0.chip { fill: ${p.accent}; fill-opacity: 0.08; stroke: ${p.accent}; stroke-opacity: 0.45; } ` +
    `.c0.chip-label { fill: ${p.accent}; } ` +
    `.c0.glyph-fill { fill: ${p.accent}; } .c0.glyph-stroke { stroke: ${p.accent}; } ` +
    `.silk-stroke { stroke: ${p.accent}; stroke-opacity: 0.085; } ` +
    `.silk-dot { fill: ${p.accent}; fill-opacity: 0.095; }` +
    (p.hint ? ` .spine-light { display: none; }` : "");

  const light =
    `.c0.title, .c0.row-title { fill: ${p.hintLight || p.light}; } ` +
    `.c0.rule { fill: ${p.light}; } ` +
    `.c0.spine-fill { fill: ${p.light}; } ` +
    `.c0.badge { fill: ${p.light}; } ` +
    `.c0.badge-pill { fill: ${p.light}; fill-opacity: 0.075; stroke: ${p.light}; stroke-opacity: 0.36; } ` +
    `.c0.plinth-bg { fill: ${p.light}; fill-opacity: 0.05; } ` +
    `.c0.chip { fill: #ffffff; fill-opacity: 0.85; stroke: ${p.light}; stroke-opacity: 0.42; } ` +
    `.c0.chip-label { fill: ${p.light}; } ` +
    `.c0.glyph-fill { fill: ${p.light}; } .c0.glyph-stroke { stroke: ${p.light}; } ` +
    `.silk-stroke { stroke: ${p.light}; stroke-opacity: 0.07; } ` +
    `.silk-dot { fill: ${p.light}; fill-opacity: 0.08; }` +
    (p.hint ? ` .spine-dark { display: none; } .spine-light { display: inline; }` : "");

  return { dark, light };
}

// ---------------------------------------------------------------------------
// Assemble + write every card SVG pair.
// ---------------------------------------------------------------------------
mkdirSync(ASSETS_DIR, { recursive: true });
const fCss = folioCSS("wc");

function renderCardSvg({ width, height, aria, gradDef, body, dark, light }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXML(aria)}">
  <defs>
    ${gradDef}
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .title      { font: 700 17.5px ${SANS}; letter-spacing: 0.25px; }
    .row-title  { font: 700 14px ${SANS}; letter-spacing: 0.2px; }
    .row-divider{ stroke: ${CV.bannerGold}; stroke-opacity: 0.34; stroke-width: 1; }
    .rule-diamond { fill: ${CV.bannerChampagne}; opacity: 0.85; }
    .inner-seam-line { stroke: ${CV.bannerGold}; stroke-opacity: 0.22; stroke-width: 0.7; }
    .inner-seam-stitch { stroke: ${CV.bannerGold}; stroke-opacity: 0.40; stroke-width: 0.7; stroke-dasharray: 2.6 2.8; stroke-linecap: round; }
    .desc       { font: 400 11.7px ${MONO}; fill: #c2ceda; }
    .badge      { font: 600 11.5px ${MONO}; }
    .badge-pill-gold { fill: ${CV.headerGold}; fill-opacity: 0.12; stroke: ${CV.bannerGold}; stroke-opacity: 0.48; stroke-width: 0.9; }
    .star-text  { fill: ${CV.bannerChampagne}; }
    .star-glyph { fill: ${CV.bannerChampagne}; }
    .badge-pill-teal { fill: ${CV.turquoise[0]}; fill-opacity: 0.12; stroke: ${CV.turquoise[0]}; stroke-opacity: 0.48; stroke-width: 0.9; }
    .dl-text    { fill: ${CV.turquoise[0]}; }
    .dl-glyph   { stroke: ${CV.turquoise[0]}; }
    .chip       { stroke-width: 1; }
    .chip-label { font: 600 9.4px ${MONO}; }
    ${dark}
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 2.2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fbf9f3; }
      ${fCss.light}
      .row-divider { stroke: #9d865d; stroke-opacity: 0.42; }
      .rule-diamond { fill: ${CV.bronze[1]}; opacity: 0.82; }
      .inner-seam-line { stroke: #b49a6c; stroke-opacity: 0.32; }
      .inner-seam-stitch { stroke: #9c7e47; stroke-opacity: 0.48; }
      .wash { display: none; }
      .desc { fill: #3b4b5c; }
      .badge-pill-gold { fill: #916400; fill-opacity: 0.08; stroke: #916400; stroke-opacity: 0.40; }
      .star-text { fill: #8a5e00; }
      .star-glyph { fill: #8a5e00; }
      .badge-pill-teal { fill: #195554; fill-opacity: 0.08; stroke: #195554; stroke-opacity: 0.40; }
      .dl-text { fill: #195554; }
      .dl-glyph { stroke: #195554; }
      ${light}
    }
  </style>
${body}
</svg>
`;
}

const featuredDatasets = projects.filter((p) => p.featured && p.dataset);
for (const p of projects) {
  if (p.featured && p.dataset) continue;
  const { gradDef, body, width, height } = p.featured ? buildCard(p) : buildCompactRow(p);
  const { dark, light } = accentRules(p);

  const status = p.private
    ? "private"
    : p.phase
      ? p.phase
      : p.dataset
        ? `dataset${p.downloads != null ? `, ${Number(p.downloads).toLocaleString("en-US")} all-time downloads` : ""}`
        : p.stars != null
          ? `${p.stars} star${p.stars === 1 ? "" : "s"}`
          : "";
  const aria = `${p.name}${status ? ` (${status})` : ""}: ${p.desc}`;

  const svg = renderCardSvg({ width, height, aria, gradDef, body, dark, light });
  const outPath = resolve(ASSETS_DIR, `work-card-${p.slug}.svg`);
  writeThemedPair(outPath, svg);
  console.log(`[work-cards] wrote ${outPath} (${svg.length} bytes)`);
}

if (featuredDatasets.length) {
  const merged = buildMergedDatasetCard(featuredDatasets);
  const { dark, light } = accentRules(merged.palette);
  const svg = renderCardSvg({
    width: merged.width,
    height: merged.height,
    aria: merged.aria,
    gradDef: merged.gradDef,
    body: merged.body,
    dark,
    light,
  });
  const outPath = resolve(ASSETS_DIR, "work-card-atlas-datasets.svg");
  writeThemedPair(outPath, svg);
  console.log(`[work-cards] wrote ${outPath} (${svg.length} bytes)`);
}
