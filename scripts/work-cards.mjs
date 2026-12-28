#!/usr/bin/env node
// scripts/work-cards.mjs
// Generates self-contained Haute-Maroquinerie architectural specimen cards
// translating Page 3 of private_CV/final_generic (Proof of Work) 1:1 into SVG:
//   - Two-chamber flagship cards (engram, pid-rs, crebain, NCP): left jewel
//     gallery chamber with tri-stripe saddle-stitched leather logo medallion,
//     beveled GitHub CTA, and repo slug; whisper stitched vertical seam; right
//     editorial chamber with Pine-Teal title, brass-rimmed star/stage pills,
//     tracked accent kicker, delicate rule, and prose; flush jewel-mineral
//     footer plinth with unboxed antique-bronze diamond-separated capability
//     typography (zero nested pill boxes, zero thick left vertical bars).
//   - Full-width dataset showcase (cobot-atlas · relief-atlas): twin tri-stripe
//     stitched leather medallions, combined stars + HF downloads + datasets
//     pills, and unboxed diamond-separated plinth.
//   - Six slim supporting-module ledger rows: miniature framed project logo
//     plate, Pine-Teal name, delicate vertical separator, one-line prose, and
//     right-aligned star/status pill (zero thick left vertical bars).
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
} from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = resolve(__dirname, "..", "assets");
const ICONS_DIR = resolve(ASSETS_DIR, "icons");

if (process.argv.slice(2).some((argument) => argument !== "--offline")) {
  throw new Error("usage: node scripts/work-cards.mjs [--offline]");
}
const OFFLINE = process.argv.includes("--offline");

const projects = PROJECTS;

// Concise uppercase tracked kickers matching private_CV/final_generic Page 3.
const KICKERS = {
  engram: "EVIDENCE-LINKED NEURAL SIMULATION",
  "pid-rs": "VERIFIABLE INFORMATION DECOMPOSITION",
  crebain: "PHYSICAL INTELLIGENCE & 3D SIMULATION",
  ncp: "NEURO-CYBERNETIC PROTOCOL",
};

// Load crisp 112x112 project icon PNGs as self-contained data URIs so cards
// render identically in GitHub README <img> embeds, browsers, and librsvg.
const iconCache = new Map();
function iconDataUri(slug) {
  if (!iconCache.has(slug)) {
    const buf = readFileSync(resolve(ICONS_DIR, `${slug}.png`));
    iconCache.set(slug, `data:image/png;base64,${buf.toString("base64")}`);
  }
  return iconCache.get(slug);
}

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
// Geometry (preserved 1:1 with README embeds: 395x150, 820x132, 820x52).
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

const f2 = (n) => Number(n.toFixed(2));

// Proportional Source Sans / humanist sans average char-width estimator.
function approxSansWidth(str, px) {
  let units = 0;
  for (const ch of str) {
    if ("ilI1.,:;|!' ".includes(ch)) units += 0.30;
    else if ("mwMW@#%&".includes(ch)) units += 0.80;
    else if (/[A-Z]/.test(ch)) units += 0.62;
    else units += 0.51;
  }
  return units * px;
}

// Greedy word-wrap tuned for proportional humanist sans descriptions.
function wrapSans(text, widthPx, fontPx, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (approxSansWidth(trial, fontPx) <= widthPx || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (approxSansWidth(last + "…", fontPx) > widthPx && last.includes(" ")) {
      last = last.replace(/\s+\S+$/, "");
    }
    lines[maxLines - 1] = last.replace(/[\s.,;:]+$/, "") + "…";
  }
  return lines;
}

function richDesc(line) {
  const SUB =
    "I" +
    '<tspan baseline-shift="-22%" font-size="8.5">sx</tspan>' +
    '<tspan baseline-shift="0">​</tspan>';
  return escapeXML(line).replace(/I_sx/g, SUB);
}

// ---------------------------------------------------------------------------
// Micro glyphs (star, download tray, dataset plates, lock).
// ---------------------------------------------------------------------------
function lock(x, y, scale, cls) {
  return (
    `<g transform="translate(${x} ${y}) scale(${scale})">` +
    `<path d="M2 6 V4.4 a4 4 0 0 1 8 0 V6" fill="none" class="glyph-stroke ${cls}" stroke-width="1.6"/>` +
    `<rect x="0" y="6" width="12" height="9" rx="1.6" class="glyph-fill ${cls}"/></g>`
  );
}

function datasetPlates(cx, cy, cls) {
  const hw = 4.3, hh = 2.2, dy = 2.9, op = [0.22, 0.34, 0.48];
  return [-dy, 0, dy]
    .map((o, i) => {
      const c = cy + o;
      const pts =
        `${f2(cx)},${f2(c - hh)} ${f2(cx + hw)},${f2(c)} ` +
        `${f2(cx)},${f2(c + hh)} ${f2(cx - hw)},${f2(c)}`;
      return `<polygon points="${pts}" class="glyph-fill glyph-stroke ${cls}" fill-opacity="${op[i]}" stroke-width="0.95" stroke-linejoin="round"/>`;
    })
    .join("");
}

function downloadGlyph(cx, cy, cls) {
  return (
    `<g class="glyph-stroke ${cls}" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M${f2(cx - 4.0)} ${f2(cy + 3.6)} h8.0"/>` +
    `<path d="M${f2(cx)} ${f2(cy - 4.5)} v5.8"/>` +
    `<path d="M${f2(cx - 2.6)} ${f2(cy - 0.9)} L${f2(cx)} ${f2(cy + 1.5)} L${f2(cx + 2.6)} ${f2(cy - 0.9)}"/>` +
    `</g>`
  );
}

function star(cx, cy, r, cls) {
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const aO = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const aI = aO + Math.PI / 5;
    pts.push(`${f2(cx + r * Math.cos(aO))},${f2(cy + r * Math.sin(aO))}`);
    pts.push(`${f2(cx + r * 0.42 * Math.cos(aI))},${f2(cy + r * 0.42 * Math.sin(aI))}`);
  }
  return `<polygon points="${pts.join(" ")}" class="glyph-fill ${cls}"/>`;
}

// ---------------------------------------------------------------------------
// Bespoke Tri-Stripe Stitched Leather Logo Medallion Escutcheon
// (Translates \porticon & \porticonboxed from private_CV/final_generic/portfolio_page.tex).
// ---------------------------------------------------------------------------
function stitchedMedallion({ cx, cy, outer = 58, slug, clipId, patternId, rimClass = "med-rim c0" }) {
  const half = outer / 2;
  const ox = f2(cx - half);
  const oy = f2(cy - half);
  const sInset = 3.2;
  const sSize = f2(outer - sInset * 2);
  const wInset = 6.2;
  const wSize = f2(outer - wInset * 2);
  const imgInset = 8.4;
  const imgSize = f2(outer - imgInset * 2);
  const rxOut = f2(outer * 0.165);
  const rxStitch = f2(Math.max(3, rxOut - sInset * 0.72));
  const rxWell = f2(Math.max(2.5, rxOut - wInset * 0.78));
  const rxImg = f2(Math.max(2, rxWell - 1.2));

  // Rhythmic Gold -> Sapphire-Teal -> Antique Bronze tri-stripe perimeter stitching
  const dashOn = 2.6;
  const step = 4.6;
  const period = step * 3;
  const dashOff = f2(period - dashOn);

  const clipDef = `<clipPath id="${clipId}"><rect x="${f2(cx - imgSize / 2)}" y="${f2(cy - imgSize / 2)}" width="${imgSize}" height="${imgSize}" rx="${rxImg}"/></clipPath>`;

  const markup = `<g class="medallion">
      <rect x="${f2(ox + 0.8)}" y="${f2(oy + 2.0)}" width="${outer}" height="${outer}" rx="${rxOut}" class="med-shadow"/>
      <rect x="${ox}" y="${oy}" width="${outer}" height="${outer}" rx="${rxOut}" class="med-collar ${rimClass}"/>
      <line x1="${f2(ox + rxOut)}" y1="${f2(oy + 0.9)}" x2="${f2(ox + outer - rxOut)}" y2="${f2(oy + 0.9)}" class="med-spec"/>
      <rect x="${f2(ox + sInset)}" y="${f2(oy + sInset)}" width="${sSize}" height="${sSize}" rx="${rxStitch}" class="med-groove"/>
      <rect x="${f2(ox + sInset)}" y="${f2(oy + sInset)}" width="${sSize}" height="${sSize}" rx="${rxStitch}" fill="none" stroke-width="0.95" stroke-linecap="round" stroke-dasharray="${dashOn} ${dashOff}" stroke-dashoffset="0" class="med-st-gold"/>
      <rect x="${f2(ox + sInset)}" y="${f2(oy + sInset)}" width="${sSize}" height="${sSize}" rx="${rxStitch}" fill="none" stroke-width="0.95" stroke-linecap="round" stroke-dasharray="${dashOn} ${dashOff}" stroke-dashoffset="-${step}" class="med-st-teal"/>
      <rect x="${f2(ox + sInset)}" y="${f2(oy + sInset)}" width="${sSize}" height="${sSize}" rx="${rxStitch}" fill="none" stroke-width="0.95" stroke-linecap="round" stroke-dasharray="${dashOn} ${dashOff}" stroke-dashoffset="-${step * 2}" class="med-st-bronze"/>
      <rect x="${f2(ox + wInset)}" y="${f2(oy + wInset)}" width="${wSize}" height="${wSize}" rx="${rxWell}" class="med-well"/>
      <rect x="${f2(ox + wInset)}" y="${f2(oy + wInset)}" width="${wSize}" height="${wSize}" rx="${rxWell}" fill="url(#${patternId})" opacity="0.72"/>
      <rect x="${f2(ox + wInset)}" y="${f2(oy + wInset)}" width="${wSize}" height="${wSize}" rx="${rxWell}" class="med-well-rim"/>
      <image href="${iconDataUri(slug)}" x="${f2(cx - imgSize / 2)}" y="${f2(cy - imgSize / 2)}" width="${imgSize}" height="${imgSize}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid meet"/>
    </g>`;

  return { clipDef, markup };
}

// Miniature countersunk jewel logo plate for supporting ledger rows (\porticonmini).
function miniMedallion({ cx, cy, size = 30, slug, clipId, patternId }) {
  const ox = f2(cx - size / 2);
  const oy = f2(cy - size / 2);
  const imgSize = size - 6;
  const clipDef = `<clipPath id="${clipId}"><rect x="${f2(cx - imgSize / 2)}" y="${f2(cy - imgSize / 2)}" width="${imgSize}" height="${imgSize}" rx="3.5"/></clipPath>`;
  const markup = `<g class="mini-medallion">
      <rect x="${ox}" y="${oy}" width="${size}" height="${size}" rx="5.5" class="mini-med-bg c0"/>
      <rect x="${ox}" y="${oy}" width="${size}" height="${size}" rx="5.5" fill="url(#${patternId})" opacity="0.65"/>
      <rect x="${ox}" y="${oy}" width="${size}" height="${size}" rx="5.5" class="mini-med-rim c0"/>
      <image href="${iconDataUri(slug)}" x="${f2(cx - imgSize / 2)}" y="${f2(cy - imgSize / 2)}" width="${imgSize}" height="${imgSize}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid meet"/>
    </g>`;
  return { clipDef, markup };
}

// Bold plinth tag width estimator (calibrated for 700-weight Source Sans + tracking).
function approxBoldSansWidth(str, px, track = 0.3) {
  let units = 0;
  for (const ch of str) {
    if ("ilI1.,:;|!' ".includes(ch)) units += 0.34;
    else if ("mwMW@#%&".includes(ch)) units += 0.88;
    else if (/[A-Z]/.test(ch)) units += 0.68;
    else units += 0.58;
  }
  return units * px + Math.max(0, str.length - 1) * track;
}

// Unboxed diamond-separated footer plinth typography (\pstack + \pstacksep in portfolio_page.tex).
function plinthTagsMarkup(items, centerX, baselineY, fontPx = 9.4, gap = 18) {
  const widths = items.map((s) => approxBoldSansWidth(s, fontPx, 0.3));
  const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, items.length - 1) * gap;
  let curX = centerX - totalW / 2;
  const parts = [];
  items.forEach((label, idx) => {
    const w = widths[idx];
    parts.push(
      `<text x="${f2(curX + w / 2)}" y="${f2(baselineY)}" text-anchor="middle" class="plinth-tag c0">${escapeXML(label)}</text>`
    );
    curX += w;
    if (idx < items.length - 1) {
      const dx = curX + gap / 2;
      const dy = baselineY - 3.3;
      const r = 2.05;
      parts.push(
        `<polygon points="${f2(dx)},${f2(dy - r)} ${f2(dx + r)},${f2(dy)} ${f2(dx)},${f2(dy + r)} ${f2(dx - r)},${f2(dy)}" class="plinth-diamond"/>`
      );
      curX += gap;
    }
  });
  return parts.join("\n    ");
}

// ---------------------------------------------------------------------------
// Build one flagship 2x2 two-chamber specimen card (395 x 150).
// ---------------------------------------------------------------------------
function buildCard(p) {
  const x = PAD_X;
  const y = 0;
  const cls = "c0";
  const patternId = `motif-${p.slug}`;
  const innerX = x + 5;
  const innerY = y + 5;
  const innerW = CARD_W - 10;
  const plinthY = y + CARD_H - 29;
  const galleryRight = x + 94;
  const galleryCx = f2((innerX + galleryRight) / 2);

  const med = stitchedMedallion({
    cx: galleryCx,
    cy: 43,
    outer: 58,
    slug: p.slug,
    clipId: `iconClip-${p.slug}`,
    patternId,
  });

  const gradDef =
    `${folioGradientDefs("wc")}
    ${projectMotifPattern(p.slug, patternId, "silk-stroke", "silk-dot")}
    <linearGradient id="ctaBgD" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0.09"/>
    </linearGradient>
    <linearGradient id="ctaBgL" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.light}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${p.light}" stop-opacity="0.17"/>
    </linearGradient>
    <clipPath id="wellClip0"><rect x="${innerX}" y="${innerY}" width="${innerW}" height="${CARD_H - 10}" rx="8.5"/></clipPath>
    ${med.clipDef}`;

  // Top-right badge pill(s) — preserves exact class="badge c0"> for hydrateStars
  // and discoverability.test.mjs.
  let badge = "";
  const bx = x + CARD_W - 14;
  const pillY = y + 13;
  const pillH = 19;
  if (p.private) {
    const pw = 74;
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="4.5" class="badge-pill-slate"/>` +
      lock(bx - 18, pillY + 4, 0.68, cls) +
      `<text x="${bx - 22}" y="${pillY + 13}" text-anchor="end" class="badge ${cls}">private</text>`;
  } else if (p.phase) {
    const pw = Math.round(p.phase.length * 6.8 + 24);
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="4.5" class="badge-pill-slate"/>` +
      `<circle cx="${bx - pw + 9}" cy="${pillY + 9.5}" r="2.6" class="glyph-fill ${cls}"/>` +
      `<text x="${bx - 8}" y="${pillY + 13}" text-anchor="end" class="badge ${cls}">${escapeXML(p.phase)}</text>`;
  } else if (p.stars != null) {
    const sTxt = String(p.stars);
    const pw = Math.max(44, Math.round(sTxt.length * 7.2 + 26));
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="4.5" class="badge-pill-gold"/>` +
      star(bx - pw + 11, pillY + 9.5, 4.6, "star-glyph") +
      `<text x="${bx - 8}" y="${pillY + 13}" text-anchor="end" class="badge ${cls}">${sTxt}</text>`;
  }

  // Right content chamber (x=104..380)
  const contentX = galleryRight + 11;
  const contentW = x + CARD_W - 14 - contentX; // 274px
  const title = `<text x="${contentX}" y="27.5" class="title">${escapeXML(p.name)}</text>`;
  const kickerText = KICKERS[p.slug] || p.headline.toUpperCase();
  const kicker = `<text x="${contentX}" y="41.5" class="kicker ${cls}">${escapeXML(kickerText)}</text>`;
  const hairline = `<rect x="${contentX}" y="47" width="54" height="1.2" rx="0.6" class="kicker-rule ${cls}"/>`;

  const lines = wrapSans(p.desc, contentW, 11.1, 3);
  const desc = lines
    .map((ln, k) => `<text x="${contentX}" y="${63 + k * 16}" class="desc">${richDesc(ln)}</text>`)
    .join("\n    ");

  // Left jewel gallery chamber: GitHub beveled CTA + micro-seam + repo slug
  const ctaW = 66;
  const ctaX = f2(galleryCx - ctaW / 2);
  const ctaY = 79;
  const repoShort = (p.repo || `sepahead/${p.name}`).replace(/^sepahead\//, "");
  const galleryCta = `<g class="gallery-cta">
      <rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="16.5" rx="4" class="cta-bg-dark"/>
      <rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="16.5" rx="4" class="cta-bg-light"/>
      <line x1="${f2(ctaX + 4)}" y1="${f2(ctaY + 0.8)}" x2="${f2(ctaX + ctaW - 4)}" y2="${f2(ctaY + 0.8)}" class="cta-spec"/>
      <rect x="${ctaX}" y="${ctaY}" width="${ctaW}" height="16.5" rx="4" class="cta-rim ${cls}"/>
      <text x="${galleryCx}" y="${f2(ctaY + 11.4)}" text-anchor="middle" class="cta-text ${cls}">GitHub &#8599;</text>
      <line x1="${f2(galleryCx - 24)}" y1="101.5" x2="${f2(galleryCx + 24)}" y2="101.5" class="inner-seam-line"/>
      <line x1="${f2(galleryCx - 22)}" y1="101.5" x2="${f2(galleryCx + 22)}" y2="101.5" class="inner-seam-stitch"/>
      <text x="${galleryCx}" y="112.5" text-anchor="middle" class="repo-slug"><tspan class="repo-owner">sepahead/</tspan><tspan class="repo-name ${cls}">${escapeXML(repoShort)}</tspan></text>
    </g>`;

  // Clipped inner chamber fills: left jewel gallery + bottom plinth
  const chambers = `<g clip-path="url(#wellClip0)">
      <rect x="${innerX}" y="${innerY}" width="${galleryRight - innerX}" height="${plinthY - innerY}" class="gallery-bg ${cls}"/>
      <rect x="${innerX}" y="${innerY}" width="${galleryRight - innerX}" height="${plinthY - innerY}" fill="url(#${patternId})" opacity="0.65"/>
      <rect x="${innerX}" y="${plinthY}" width="${innerW}" height="${CARD_H - 5 - plinthY}" class="plinth-bg ${cls}"/>
    </g>`;

  // Whisper interior stitched leather seams (vertical gallery divider + horizontal plinth seam)
  const seams =
    `<line x1="${galleryRight}" y1="${innerY + 1}" x2="${galleryRight}" y2="${plinthY}" class="inner-seam-line"/>` +
    `<line x1="${galleryRight}" y1="${innerY + 4}" x2="${galleryRight}" y2="${plinthY - 3}" class="inner-seam-stitch"/>` +
    `<line x1="${innerX + 1}" y1="${plinthY}" x2="${innerX + innerW - 1}" y2="${plinthY}" class="inner-seam-line"/>` +
    `<line x1="${innerX + 5}" y1="${plinthY}" x2="${innerX + innerW - 5}" y2="${plinthY}" class="inner-seam-stitch"/>`;

  const plinthTags = plinthTagsMarkup(p.stack, x + CARD_W / 2, plinthY + 16.5, 9.1, 18);

  const body = `  <g class="card-group">
    ${folioFrameMarkup({ x: x + 0.5, y: y + 0.5, w: CARD_W - 1, h: CARD_H - 1, rx: 13, welt: 4.5, idPrefix: "wc", patternId, crownInset: 20, crownHalfH: 1.05 })}
    ${chambers}
    ${seams}
    ${med.markup}
    ${galleryCta}
    ${title}
    ${badge}
    ${kicker}
    ${hairline}
    ${desc}
    ${plinthTags}
  </g>`;

  return { gradDef, body, width: SVG_W, height: SVG_H };
}

// ---------------------------------------------------------------------------
// Build one compact supporting-module ledger row (820 x 52).
// Mirrors private_CV's Page 3 Supporting Modules architectural one-liner ledger.
// ---------------------------------------------------------------------------
function buildCompactRow(p) {
  const x = ROW_PAD_X;
  const y = ROW_PAD_Y;
  const cls = "c0";
  const patternId = `motif-${p.slug}`;
  const midY = y + ROW_H / 2;

  const mini = miniMedallion({
    cx: x + 28,
    cy: midY,
    size: 30,
    slug: p.slug,
    clipId: `miniClip-${p.slug}`,
    patternId,
  });

  const gradDef =
    `${folioGradientDefs("wc")}
    ${projectMotifPattern(p.slug, patternId, "silk-stroke", "silk-dot")}
    ${mini.clipDef}`;

  let badge = "";
  const bx = x + ROW_W - 14;
  const pillH = 20;
  const pillY = midY - pillH / 2;
  if (p.private) {
    const pw = 74;
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="4.5" class="badge-pill-slate"/>` +
      lock(bx - 18, midY - 5, 0.68, cls) +
      `<text x="${bx - 22}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">private</text>`;
  } else if (p.phase) {
    const pw = Math.round(p.phase.length * 6.8 + 24);
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="4.5" class="badge-pill-slate"/>` +
      `<circle cx="${bx - pw + 9}" cy="${midY}" r="2.5" class="glyph-fill ${cls}"/>` +
      `<text x="${bx - 8}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">${escapeXML(p.phase)}</text>`;
  } else if (p.stars != null) {
    const sTxt = String(p.stars);
    const pw = Math.max(44, Math.round(sTxt.length * 7.2 + 26));
    badge =
      `<rect x="${bx - pw}" y="${pillY}" width="${pw}" height="${pillH}" rx="4.5" class="badge-pill-gold"/>` +
      star(bx - pw + 11, midY, 4.6, "star-glyph") +
      `<text x="${bx - 8}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">${sTxt}</text>`;
  }

  const title = `<text x="${x + 52}" y="${midY + 4.8}" class="row-title">${escapeXML(p.name)}</text>`;
  const divider = `<line x1="${x + 140}" y1="${y + 12}" x2="${x + 140}" y2="${y + ROW_H - 12}" class="row-divider"/>`;
  const lines = wrapSans(p.desc, 576, 12.0, 1);
  const desc = `<text x="${x + 154}" y="${midY + 4.3}" font-size="11.8" class="desc">${richDesc(lines[0])}</text>`;

  const body = `  <g class="card-group">
    ${folioFrameMarkup({ x: x + 0.5, y: y + 0.5, w: ROW_W - 1, h: ROW_H - 1, rx: 10, welt: 3.5, idPrefix: "wc", patternId, bottomCrown: false, crownInset: 24, crownHalfH: 0.85 })}
    ${mini.markup}
    ${title}
    ${divider}
    ${desc}
    ${badge}
  </g>`;

  return { gradDef, body, width: ROW_SVG_W, height: ROW_SVG_H };
}

// ---------------------------------------------------------------------------
// Build the merged full-width synthetic-3D datasets showcase (820 x 132).
// Mirrors private_CV's Page 3 \portdatasetwide with twin stitched medallions.
// ---------------------------------------------------------------------------
function buildMergedDatasetCard(datasets) {
  const x = ROW_PAD_X;
  const y = ROW_PAD_Y;
  const cls = "c0";
  const accent = "#c99be8";
  const light = "#683666";
  const totalStars = datasets.reduce((sum, d) => sum + (d.stars ?? 0), 0);
  const totalDownloads = datasets.reduce((sum, d) => sum + (d.downloads ?? 0), 0);
  const fmtNum = (n) => Number(n).toLocaleString("en-US");
  const titleText = "cobot-atlas · relief-atlas";
  const descText =
    "Synthetic 3D pipelines & datasets: Cobot Atlas pairs a Python generator with 2,008 MIT robotics assets (HF & Zenodo DOIs); Relief Atlas builds a 10,079-item QA-gated disaster-relief mesh & splat manifest.";
  const tags = ["Synthetic Data", "Data Pipelines", "3D Meshes & Splats", "Embodied Agents / VLA", "Robotics"];

  const innerX = x + 5;
  const innerY = y + 5;
  const innerW = WIDE_W - 10;
  const plinthY = y + WIDE_H - 29;
  const galleryRight = x + 144;
  const medCy = f2((innerY + plinthY) / 2);

  const med1 = stitchedMedallion({
    cx: x + 44,
    cy: medCy,
    outer: 54,
    slug: "cobot-atlas",
    clipId: "iconClip-cobot",
    patternId: "motif-atlas",
    rimClass: "med-rim-cobot",
  });
  const med2 = stitchedMedallion({
    cx: x + 106,
    cy: medCy,
    outer: 54,
    slug: "relief-atlas",
    clipId: "iconClip-relief",
    patternId: "motif-atlas",
    rimClass: "med-rim-relief",
  });

  const gradDef =
    `${folioGradientDefs("wc")}
    ${projectMotifPattern("atlas-datasets", "motif-atlas", "silk-stroke", "silk-dot")}
    <clipPath id="wellClipWide"><rect x="${innerX}" y="${innerY}" width="${innerW}" height="${WIDE_H - 10}" rx="8.5"/></clipPath>
    ${med1.clipDef}
    ${med2.clipDef}`;

  // Top-right badge cluster: datasets + stars + HF downloads
  const bx = x + WIDE_W - 16;
  const pillY = y + 14;
  const pillH = 20;
  const dlStr = fmtNum(totalDownloads);
  const dlPw = Math.round(dlStr.length * 7.2 + 28);
  const starStr = String(totalStars);
  const starPw = Math.max(44, Math.round(starStr.length * 7.2 + 26));
  const dsPw = 82;

  const dlX = bx;
  const starX = dlX - dlPw - 6;
  const dsX = starX - starPw - 6;

  const badge =
    `<rect x="${dlX - dlPw}" y="${pillY}" width="${dlPw}" height="${pillH}" rx="4.5" class="badge-pill-teal"/>` +
    downloadGlyph(dlX - dlPw + 11, pillY + 10, "dl-glyph") +
    `<text x="${dlX - 8}" y="${pillY + 14}" text-anchor="end" data-metric="downloads" class="badge dl-text">${dlStr}</text>` +
    `<rect x="${starX - starPw}" y="${pillY}" width="${starPw}" height="${pillH}" rx="4.5" class="badge-pill-gold"/>` +
    star(starX - starPw + 11, pillY + 10, 4.6, "star-glyph") +
    `<text x="${starX - 8}" y="${pillY + 14}" text-anchor="end" data-metric="stars" class="badge star-text">${starStr}</text>` +
    `<rect x="${dsX - dsPw}" y="${pillY}" width="${dsPw}" height="${pillH}" rx="4.5" class="badge-pill-slate"/>` +
    datasetPlates(dsX - dsPw + 11, pillY + 10, cls) +
    `<text x="${dsX - 8}" y="${pillY + 14}" text-anchor="end" class="badge ${cls}">datasets</text>`;

  const contentX = galleryRight + 14;
  const contentW = x + WIDE_W - 16 - contentX; // 642px
  const title =
    `<text x="${contentX}" y="${y + 30}" class="title">` +
    `cobot-atlas<tspan class="title-dot" dx="5">&#183;</tspan><tspan dx="5">relief-atlas</tspan></text>`;
  const kicker =
    `<line x1="${contentX + 214}" y1="${y + 18}" x2="${contentX + 214}" y2="${y + 32}" class="row-divider"/>` +
    `<text x="${contentX + 224}" y="${y + 28.5}" class="kicker-wide ${cls}">SYNTHETIC 3D PIPELINES &amp; DATASETS</text>`;

  const lines = wrapSans(descText, contentW, 11.8, 2);
  const desc = lines
    .map((ln, k) => `<text x="${contentX}" y="${y + 54 + k * 17.5}" font-size="11.8" class="desc">${richDesc(ln)}</text>`)
    .join("\n    ");

  const chambers = `<g clip-path="url(#wellClipWide)">
      <rect x="${innerX}" y="${innerY}" width="${galleryRight - innerX}" height="${plinthY - innerY}" class="gallery-bg ${cls}"/>
      <rect x="${innerX}" y="${innerY}" width="${galleryRight - innerX}" height="${plinthY - innerY}" fill="url(#motif-atlas)" opacity="0.65"/>
      <rect x="${innerX}" y="${plinthY}" width="${innerW}" height="${WIDE_H - 5 - plinthY}" class="plinth-bg ${cls}"/>
    </g>`;

  const seams =
    `<line x1="${galleryRight}" y1="${innerY + 1}" x2="${galleryRight}" y2="${plinthY}" class="inner-seam-line"/>` +
    `<line x1="${galleryRight}" y1="${innerY + 4}" x2="${galleryRight}" y2="${plinthY - 3}" class="inner-seam-stitch"/>` +
    `<line x1="${innerX + 1}" y1="${plinthY}" x2="${innerX + innerW - 1}" y2="${plinthY}" class="inner-seam-line"/>` +
    `<line x1="${innerX + 5}" y1="${plinthY}" x2="${innerX + innerW - 5}" y2="${plinthY}" class="inner-seam-stitch"/>`;

  const plinthTags = plinthTagsMarkup(tags, x + WIDE_W / 2, plinthY + 17, 10.0, 22);

  const body = `  <g class="card-group">
    ${folioFrameMarkup({ x: x + 0.5, y: y + 0.5, w: WIDE_W - 1, h: WIDE_H - 1, rx: 13, welt: 4.5, idPrefix: "wc", patternId: "motif-atlas", crownInset: 26, crownHalfH: 1.05 })}
    ${chambers}
    ${seams}
    ${med1.markup}
    ${med2.markup}
    ${title}
    ${kicker}
    ${badge}
    ${desc}
    ${plinthTags}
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
// Per-card accent CSS (dark + light), matching private_CV Page 3 jewel tokens.
// ---------------------------------------------------------------------------
function accentRules(p) {
  const dark =
    `.c0.kicker, .c0.kicker-wide { fill: ${p.accent}; } ` +
    `.c0.kicker-rule { fill: ${p.accent}; opacity: 0.52; } ` +
    `.c0.gallery-bg { fill: ${p.accent}; fill-opacity: 0.065; } ` +
    `.c0.plinth-bg { fill: ${p.accent}; fill-opacity: 0.075; } ` +
    `.c0.plinth-tag { fill: ${CV.bannerIvory}; } ` +
    `.c0.cta-rim { stroke: ${p.accent}; stroke-opacity: 0.58; } ` +
    `.c0.cta-text { fill: ${p.hint || p.accent}; } ` +
    `.c0.repo-name { fill: ${p.hint || p.accent}; } ` +
    `.c0.med-rim { stroke: ${p.accent}; stroke-opacity: 0.55; } ` +
    `.c0.mini-med-bg { fill: #122337; } ` +
    `.c0.mini-med-rim { stroke: ${p.accent}; stroke-opacity: 0.55; } ` +
    `.c0.badge { fill: ${p.stars != null ? CV.bannerChampagne : p.accent}; } ` +
    `.c0.glyph-fill { fill: ${p.accent}; } .c0.glyph-stroke { stroke: ${p.accent}; } ` +
    `.silk-stroke { stroke: ${p.accent}; stroke-opacity: 0.08; } ` +
    `.silk-dot { fill: ${p.accent}; fill-opacity: 0.09; }`;

  const light =
    `.c0.kicker, .c0.kicker-wide { fill: ${p.light}; } ` +
    `.c0.kicker-rule { fill: ${p.light}; opacity: 0.44; } ` +
    `.c0.gallery-bg { fill: ${p.light}; fill-opacity: 0.068; } ` +
    `.c0.plinth-bg { fill: ${p.light}; fill-opacity: 0.072; } ` +
    `.c0.plinth-tag { fill: ${CV.primary}; } ` +
    `.c0.cta-rim { stroke: ${p.light}; stroke-opacity: 0.54; } ` +
    `.c0.cta-text { fill: ${p.light}; } ` +
    `.c0.repo-name { fill: ${p.light}; } ` +
    `.c0.med-rim { stroke: ${p.light}; stroke-opacity: 0.52; } ` +
    `.c0.mini-med-bg { fill: #ffffff; } ` +
    `.c0.mini-med-rim { stroke: ${p.light}; stroke-opacity: 0.48; } ` +
    `.c0.badge { fill: ${p.stars != null ? "#8a5e00" : p.light}; } ` +
    `.c0.glyph-fill { fill: ${p.light}; } .c0.glyph-stroke { stroke: ${p.light}; } ` +
    `.silk-stroke { stroke: ${p.light}; stroke-opacity: 0.072; } ` +
    `.silk-dot { fill: ${p.light}; fill-opacity: 0.082; }`;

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
    .title      { font: 700 17px ${SANS}; fill: #eef4f7; letter-spacing: 0.15px; }
    .title-dot  { fill: ${CV.bannerGold}; opacity: 0.85; }
    .row-title  { font: 700 13.8px ${SANS}; fill: #eef4f7; letter-spacing: 0.1px; }
    .kicker     { font: 700 8.5px ${SANS}; letter-spacing: 0.85px; }
    .kicker-wide{ font: 700 8.0px ${SANS}; letter-spacing: 0.65px; }
    .row-divider{ stroke: ${CV.bannerGold}; stroke-opacity: 0.34; stroke-width: 0.9; }
    .inner-seam-line   { stroke: ${CV.bannerGold}; stroke-opacity: 0.24; stroke-width: 0.65; }
    .inner-seam-stitch { stroke: ${CV.bannerGold}; stroke-opacity: 0.46; stroke-width: 0.65; stroke-dasharray: 2.3 2.5; stroke-linecap: round; }
    .desc       { font: 400 11.1px ${SANS}; fill: #ced8e2; }
    .plinth-tag { font: 700 9.1px ${SANS}; letter-spacing: 0.3px; }
    .plinth-diamond { fill: ${CV.bannerChampagne}; opacity: 0.88; }
    .badge      { font: 700 10.6px ${SANS}; font-variant-numeric: tabular-nums; }
    .badge-pill-gold  { fill: ${CV.headerGold}; fill-opacity: 0.13; stroke: ${CV.bannerGold}; stroke-opacity: 0.50; stroke-width: 0.85; }
    .badge-pill-slate { fill: #9baab9; fill-opacity: 0.11; stroke: #9baab9; stroke-opacity: 0.38; stroke-width: 0.85; }
    .badge-pill-teal  { fill: ${CV.turquoise[0]}; fill-opacity: 0.13; stroke: ${CV.turquoise[0]}; stroke-opacity: 0.50; stroke-width: 0.85; }
    .star-text  { fill: ${CV.bannerChampagne}; }
    .star-glyph { fill: ${CV.bannerChampagne}; }
    .dl-text    { fill: ${CV.turquoise[0]}; }
    .dl-glyph   { stroke: ${CV.turquoise[0]}; }
    .cta-bg-dark  { fill: url(#ctaBgD); }
    .cta-bg-light { display: none; }
    .cta-spec   { stroke: #ffffff; stroke-opacity: 0.16; stroke-width: 0.6; }
    .cta-rim    { fill: none; stroke-width: 0.85; }
    .cta-text   { font: 700 9.4px ${SANS}; letter-spacing: 0.35px; }
    .repo-slug  { font: 600 8.1px ${SANS}; }
    .repo-owner { fill: #8c9dad; font-weight: 500; }
    .repo-name  { font-weight: 700; }
    .med-shadow { fill: #04080e; fill-opacity: 0.42; }
    .med-collar { fill: #15263a; stroke-width: 0.9; }
    .med-rim-cobot  { stroke: #60a5fa; stroke-opacity: 0.58; }
    .med-rim-relief { stroke: #e06c88; stroke-opacity: 0.58; }
    .med-spec   { stroke: #ffffff; stroke-opacity: 0.18; stroke-width: 0.65; }
    .med-groove { fill: none; stroke: #050b13; stroke-opacity: 0.45; stroke-width: 1.5; }
    .med-st-gold   { stroke: ${CV.bannerChampagne}; stroke-opacity: 0.88; }
    .med-st-teal   { stroke: ${CV.turquoise[0]}; stroke-opacity: 0.86; }
    .med-st-bronze { stroke: ${CV.bannerBronze}; stroke-opacity: 0.90; }
    .med-well   { fill: #0d1826; }
    .med-well-rim { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.46; stroke-width: 0.65; }
    .mini-med-rim { fill: none; stroke-width: 0.85; }
    ${dark}
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 1.8; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fcfaf5; }
      ${fCss.light}
      .title, .row-title { fill: #175251; }
      .title-dot { fill: ${CV.bronze[1]}; }
      .row-divider { stroke: #1f6968; stroke-opacity: 0.36; }
      .inner-seam-line { stroke: #b49a6c; stroke-opacity: 0.34; }
      .inner-seam-stitch { stroke: #9c7e47; stroke-opacity: 0.52; }
      .desc { fill: ${CV.primary}; }
      .plinth-diamond { fill: ${CV.bronze[1]}; opacity: 0.86; }
      .badge-pill-gold  { fill: #916400; fill-opacity: 0.075; stroke: #916400; stroke-opacity: 0.42; }
      .badge-pill-slate { fill: #eef2f3; fill-opacity: 0.9; stroke: #51606e; stroke-opacity: 0.38; }
      .badge-pill-teal  { fill: #195554; fill-opacity: 0.075; stroke: #195554; stroke-opacity: 0.42; }
      .star-text, .star-glyph { fill: #8a5e00; }
      .dl-text { fill: #195554; }
      .dl-glyph { stroke: #195554; }
      .cta-bg-dark { display: none; }
      .cta-bg-light { display: inline; fill: url(#ctaBgL); }
      .cta-spec { stroke: #ffffff; stroke-opacity: 0.85; }
      .repo-owner { fill: #5e6e7d; }
      .med-shadow { fill: #1f3f60; fill-opacity: 0.14; }
      .med-collar { fill: #f3ecdc; }
      .med-rim-cobot  { stroke: #265898; stroke-opacity: 0.55; }
      .med-rim-relief { stroke: #902a44; stroke-opacity: 0.55; }
      .med-spec { stroke: #ffffff; stroke-opacity: 0.82; }
      .med-groove { stroke: #947642; stroke-opacity: 0.18; }
      .med-st-gold   { stroke: ${CV.headerGold}; stroke-opacity: 0.88; }
      .med-st-teal   { stroke: ${CV.turquoiseMid[1]}; stroke-opacity: 0.86; }
      .med-st-bronze { stroke: ${CV.bronze[1]}; stroke-opacity: 0.90; }
      .med-well { fill: #ffffff; }
      .med-well-rim { stroke: #b49456; stroke-opacity: 0.54; }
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
