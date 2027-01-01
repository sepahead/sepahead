#!/usr/bin/env node
// scripts/work-cards.mjs
// Generates one self-contained SVG per project card: assets/work-card-<slug>.svg.
// Each card is its own image so the README can wrap it in a clickable link to
// the project's repo page — links inside an <img>-embedded SVG are NOT clickable
// on GitHub, but a markdown image link [![alt](card.svg)](url) is. The visual
// language is unchanged from the previous single-panel work-cards.svg: rounded
// card, per-project accent spine + wash, status badge (stars / phase / dataset /
// lock), one-liner and stack chips, ui-monospace. Theme-adaptive (prefers-color-scheme),
// reduced-motion safe, zero deps.
//
// Live star counts: with a token (GitHub Actions provides GITHUB_TOKEN) each
// public repo's stargazerCount is refreshed. Without one, the last published
// card is the fallback, then data.mjs for a first generation. Phase and dataset
// cards keep their truthful status badge. Run: `node scripts/work-cards.mjs`.
// Use `--offline` to preserve published counters without any network request.

import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS } from "./data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = resolve(__dirname, "..", "assets");
if (process.argv.slice(2).some((argument) => argument !== "--offline")) {
  throw new Error("usage: node scripts/work-cards.mjs [--offline]");
}
const OFFLINE = process.argv.includes("--offline");

const projects = PROJECTS;
// each public repo's current stargazerCount so the badges auto-update; the
// `stars` in data.mjs is the no-token fallback. Phase and dataset repos retain
// their semantic badge. Run by the work-cards.yml cron; a local run without a
// token just uses the fallback.
// ---------------------------------------------------------------------------
async function hydrateStars(list) {
  // Seed from the last published cards before consulting the network. The
  // baked-in data is intentionally only a first-generation fallback and can
  // lag the scheduled live counts.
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
      // First generation: no published card yet; data.mjs remains the fallback.
    }
  }

  if (OFFLINE) return;
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
  if (!token) {
    console.warn("[work-cards] no token; using published/baked-in star counts.");
    return;
  }
  for (const p of list) {
    // `phase` (design-stage) repos carry a status word, not a star count.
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
// Refresh ALL-TIME Hugging Face download totals for dataset cards carrying an
// `hf` dataset id. The Hub's default `downloads` field is only a rolling
// 30-day window; `expand[]=downloadsAllTime` returns the lifetime total, which
// is what the card shows. Public endpoint, no token required, so unlike stars
// this also refreshes on local runs; the baked-in `downloads` in data.mjs is
// the offline/failure fallback (same pattern as `stars`).
// ---------------------------------------------------------------------------
async function hydrateDownloads(list) {
  for (const p of list) {
    if (!p.hf) continue;
    // Sticky floor: all-time downloads are monotone, so the committed merged
    // dataset SVG's badge count is always a valid lower bound.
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
        // First generation: no committed SVG yet; the data.mjs fallback stands.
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
// Card geometry. CARD_W/CARD_H match the original grid cells exactly. PAD_X
// adds 1px transparent padding on each side so a README <table cellspacing="20">
// yields a 22px gutter (1 + 20 + 1) — the same as the original grid's GUTTER —
// while the vertical row gap stays 20px (cellspacing).
// ---------------------------------------------------------------------------
const CARD_W = 393;
const CARD_H = 150;
const PAD_X = 1;
const SVG_W = CARD_W + 2 * PAD_X; // 395
const SVG_H = CARD_H;             // 150

// Compact single-line horizontal row geometry for supporting tools & modules.
const ROW_W = 816;
const ROW_H = 48;
const ROW_PAD_X = 2;
const ROW_PAD_Y = 2;
const ROW_SVG_W = ROW_W + 2 * ROW_PAD_X; // 820
const ROW_SVG_H = ROW_H + 2 * ROW_PAD_Y; // 52

// Card interior metrics (unchanged from the original combined panel).
const SPINE_W = 4;       // accent spine down the left edge
const PADL = 22;         // left padding (text start)
const PADR = 18;         // right padding
const TITLE_Y = 38;      // title baseline within card
const DESC_TOP = 63;     // first description line baseline within card
const DESC_LH = 17;      // description line-height
const DESC_PX = 7.2;     // px width of one description char at 12px mono (measured)
const CHIP_H = 22;
const CHIP_BOTTOM = 22;  // gap from card bottom to chip baseline area

const escapeXML = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));

// Branch project medallions from the CV (assets/project-icons/<slug>.png, 256px,
// transparent). Embedded as data URIs so each card stays a standalone SVG that
// renders inside an <img> on GitHub without any external request.
const iconCache = new Map();
function projectIconDataUri(slug) {
  if (iconCache.has(slug)) return iconCache.get(slug);
  let uri = null;
  try {
    const png = readFileSync(resolve(ASSETS_DIR, "project-icons", `${slug}.png`));
    uri = `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    uri = null; // no icon for this slug: the card renders without one
  }
  iconCache.set(slug, uri);
  return uri;
}

// One circular-medallion icon at (x, y) with a square `size`. The PNG carries
// its own transparent cut-out, so no clip path is needed.
function projectIcon(slug, x, y, size) {
  const uri = projectIconDataUri(slug);
  if (!uri) return "";
  return `<image x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size}" height="${size}" href="${uri}" preserveAspectRatio="xMidYMid meet" class="project-icon"/>`;
}

// Greedy word-wrap to a pixel budget (monospace → char count × per-char px).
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

// I_sx → I with subscript "sx" (used in pid-rs). Returns SVG <tspan> markup.
// The trailing tspan restores the baseline (dy back up) so following glyphs sit
// on the line again. Built without spaces collapsing the opening tag.
function richDesc(line) {
  const SUB = "I" +
    '<tspan baseline-shift="-22%" font-size="9">sx</tspan>' +
    '<tspan baseline-shift="0">​</tspan>';
  return escapeXML(line).replace(/I_sx/g, SUB);
}

// Lock glyph (matches scripts/work-graph.mjs). Top-left of the 12×15 lock body
// sits at (x, y); `scale` shrinks it. Colour comes from the `.c0.glyph-stroke`
// / `.c0.glyph-fill` CSS rules (theme-adaptive, no CSS-variable dependency on a
// presentation attribute, works in every SVG renderer).
function lock(x, y, scale, cls) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">` +
    `<path d="M2 6 V4.4 a4 4 0 0 1 8 0 V6" fill="none" class="glyph-stroke ${cls}" stroke-width="1.6"/>` +
    `<rect x="0" y="6" width="12" height="9" rx="1.6" class="glyph-fill ${cls}"/></g>`;
}

// Dataset glyph: a small stack of isometric mesh-sample plates (mirrors the
// work-graph dataset chips) so a dataset card reads as "a layered collection of
// 3-D assets" rather than a starred code project. Centred at (cx, cy).
function datasetPlates(cx, cy, cls) {
  const hw = 4.6, hh = 2.4, dy = 3.1, op = [0.18, 0.28, 0.42];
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

// Download glyph: arrow descending into a tray (the conventional "downloads"
// mark), drawn stroke-only to match the other badge glyphs. Centred at (cx, cy).
function downloadGlyph(cx, cy, cls) {
  return (
    `<g class="glyph-stroke ${cls}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M${(cx - 4.5).toFixed(1)} ${(cy + 4).toFixed(1)} h9"/>` +
    `<path d="M${cx.toFixed(1)} ${(cy - 5).toFixed(1)} v6.5"/>` +
    `<path d="M${(cx - 3).toFixed(1)} ${(cy - 1).toFixed(1)} L${cx.toFixed(1)} ${(cy + 1.5).toFixed(1)} L${(cx + 3).toFixed(1)} ${(cy - 1).toFixed(1)}"/>` +
    `</g>`
  );
}

// Star glyph (filled 5-point star) centred at (cx, cy), radius r.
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
// Build one card's inner SVG elements at local origin (PAD_X, 0).
// Returns { gradDef, body }.
// ---------------------------------------------------------------------------
function buildCard(p) {
  const x = PAD_X;
  const y = 0;
  const cls = "c0"; // single card per SVG → always c0

  // Per-card accent wash: a faint radial bloom anchored at the top-left so the
  // card reads as "owned" by its colour without overpowering the text.
  const gid = "wash0";
  // Engram (the only `hint` card) weaves a brighter SILVER sheen in via
  // GRADIENTS, not stuck-on shapes: a mid->bright silver spine gradient (dark +
  // light variants) and a faint silver-sheen radial bloom from the opposite
  // (bottom-right) corner.
  // Spine gradients use userSpaceOnUse along the actual (zero-width, vertical)
  // spine path so they render reliably everywhere; objectBoundingBox over a
  // zero-area bbox is mishandled by some renderers (e.g. GitHub). The spine runs
  // vertically at x = PAD_X + 1.5 from y = 14 to y = CARD_H - 14.
  const spineX = PAD_X + 1.5;
  const spineY1 = 14;
  const spineY2 = CARD_H - 14;
  const hintDefs = p.hint
    ? `<linearGradient id="spine0" gradientUnits="userSpaceOnUse" x1="${spineX}" y1="${spineY1}" x2="${spineX}" y2="${spineY2}"><stop offset="0%" stop-color="${p.accent}"/><stop offset="100%" stop-color="${p.hint}"/></linearGradient>` +
      `<linearGradient id="spine0L" gradientUnits="userSpaceOnUse" x1="${spineX}" y1="${spineY1}" x2="${spineX}" y2="${spineY2}"><stop offset="0%" stop-color="${p.light}"/><stop offset="100%" stop-color="${p.hintLight || p.hint}"/></linearGradient>` +
      `<radialGradient id="wash1" cx="8%" cy="0%" r="120%"><stop offset="0%" stop-color="${p.hint}" stop-opacity="0.16"/><stop offset="55%" stop-color="${p.hint}" stop-opacity="0"/></radialGradient>`
    : "";
  const gradDef =
    `<radialGradient id="${gid}" cx="${p.hint ? "100%" : "8%"}" cy="${p.hint ? "100%" : "0%"}" r="120%">` +
      `<stop offset="0%" stop-color="${p.grad}" stop-opacity="0.9"/>` +
      `<stop offset="60%" stop-color="${p.grad}" stop-opacity="0"/></radialGradient>` +
      hintDefs;

  // Status badge (top-right): stars (★ + count), a lock for private repos, or
  // a compass-point glyph + phase word for design-stage repos (no "★ 0").
  let badge = "";
  const bx = x + CARD_W - PADR;
  if (p.private) {
    badge =
      lock(bx - 11, y + 16, 0.78, cls) +
      `<text x="${bx - 16}" y="${y + 28}" text-anchor="end" class="badge ${cls}">private</text>`;
  } else if (p.phase) {
    badge =
      `<circle cx="${bx - 10}" cy="${y + 22}" r="5" fill="none" stroke-width="1.4" class="glyph-stroke ${cls}"/>` +
      `<circle cx="${bx - 10}" cy="${y + 22}" r="1.6" class="glyph-fill ${cls}"/>` +
      `<text x="${bx - 21}" y="${y + 27}" text-anchor="end" class="badge ${cls}">${escapeXML(p.phase)}</text>`;
  } else if (p.dataset) {
    badge =
      datasetPlates(bx - 7, y + 22, cls) +
      `<text x="${bx - 16}" y="${y + 27}" text-anchor="end" class="badge ${cls}">dataset</text>`;
  } else if (p.stars != null) {
    badge =
      star(bx - 6, y + 22, 6, cls) +
      `<text x="${bx - 16}" y="${y + 27}" text-anchor="end" class="badge ${cls}">${p.stars}</text>`;
  }

  // Branch medallion from the CV, seated left of the title. When present the
  // title and its accent rule shift right to clear it.
  const iconSize = 42;
  const icon = projectIcon(p.slug, x + PADL - 2, 10, iconSize);
  const headShift = icon ? iconSize + 8 : 0;
  const titleX = x + PADL + headShift;

  // Title (accent-tinted). Reserve room on the right for the badge.
  const titleMaxPx = CARD_W - PADL - PADR - 64 - headShift;
  const title = `<text x="${titleX}" y="${y + TITLE_Y}" class="title ${cls}" textLength="${Math.min(p.name.length * 13, titleMaxPx)}" lengthAdjust="spacingAndGlyphs">${escapeXML(p.name)}</text>`;

  // Accent rule under the title: short, like the hero underline.
  const rule = `<rect x="${titleX}" y="${y + TITLE_Y + 8}" width="34" height="2.5" rx="1.25" class="rule ${cls}"/>`;

  // Description (2–3 wrapped lines), muted.
  const descW = CARD_W - PADL - PADR;
  const lines = wrap(p.desc, descW, 3);
  const desc = lines
    .map((ln, k) => `<text x="${x + PADL}" y="${y + DESC_TOP + k * DESC_LH}" class="desc">${richDesc(ln)}</text>`)
    .join("\n    ");

// Stack chips along the bottom: accent-outlined pills sized so full high-signal
  // domain tags fit cleanly on one line across the 393px flagship card.
  let cx = x + PADL;
  const chipY = y + CARD_H - CHIP_BOTTOM - CHIP_H + 4;
  const chips = p.stack
    .map((s) => {
      const w = Math.round(s.length * 5.8 + 10);
      const el =
        `<g><rect x="${cx}" y="${chipY}" width="${w}" height="${CHIP_H}" rx="6" class="chip ${cls}"/>` +
        `<text x="${cx + w / 2}" y="${chipY + 14.5}" text-anchor="middle" class="chip-label ${cls}">${escapeXML(s)}</text></g>`;
      cx += w + 5;
      return el;
    })
    .join("\n    ");

  // All-time Hugging Face downloads (dataset cards with an `hf` id): a
  // bottom-right readout on the chip row, mirroring the chips' baseline.
  const fmtNum = (n) => Number(n).toLocaleString("en-US");
  const dl =
    p.dataset && p.downloads != null
      ? downloadGlyph(x + CARD_W - PADR - 6, chipY + 10, cls) +
        `<text x="${x + CARD_W - PADR - 16}" y="${chipY + 15}" text-anchor="end" class="badge ${cls}">${fmtNum(p.downloads)}</text>`
      : "";

  // Spine: a solid accent bar normally; for `hint` cards a mid->bright silver
  // vertical gradient (dark/light variants toggled by prefers-color-scheme). Both
  // carry the `spine` class so the hover lift still applies.
  const spineD = `M${x + 1.5} ${y + 14} v${CARD_H - 28}`;
  const spine = p.hint
    ? `<path d="${spineD}" class="spine spine-dark" stroke="url(#spine0)" stroke-width="${SPINE_W}" stroke-linecap="round"/>
    <path d="${spineD}" class="spine spine-light" stroke="url(#spine0L)" stroke-width="${SPINE_W}" stroke-linecap="round"/>`
    : `<path d="${spineD}" class="spine ${cls}" stroke-width="${SPINE_W}" stroke-linecap="round"/>`;

  // Faint silver-sheen bloom from the bottom-right corner (hint cards only). It
  // rides the same `.wash` class so it's hidden in light mode (a dark-mode bloom).
  const sheenWash = p.hint
    ? `\n    <rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="14" fill="url(#wash1)" class="wash wash-sheen"/>`
    : "";

  const body = `  <g class="card-group">
    <rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="14" class="card featured-card ${cls}"/>
    <rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="14" fill="url(#${gid})" class="wash"/>${sheenWash}
    ${spine}
    ${icon}
    ${title}
    ${rule}
    ${badge}
    ${desc}
    ${chips}${dl ? `\n    ${dl}` : ""}
  </g>`;

  return { gradDef, body, width: SVG_W, height: SVG_H };
}

// ---------------------------------------------------------------------------
// Build one compact full-width horizontal row for supporting tools & modules.
// Mirrors the CV's two-tier hierarchy: featured projects take full hero cards,
// while supporting modules sit cleanly underneath as crisp one-line rows.
// ---------------------------------------------------------------------------
function buildCompactRow(p) {
  const x = ROW_PAD_X;
  const y = ROW_PAD_Y;
  const cls = "c0";
  const gid = "wash0";
  const gradDef =
    `<linearGradient id="${gid}" x1="0%" y1="50%" x2="32%" y2="50%">` +
      `<stop offset="0%" stop-color="${p.grad}" stop-opacity="0.72"/>` +
      `<stop offset="100%" stop-color="${p.grad}" stop-opacity="0"/></linearGradient>`;

  let badge = "";
  const bx = x + ROW_W - 18;
  const midY = y + ROW_H / 2;
  if (p.private) {
    badge =
      lock(bx - 11, midY - 6, 0.75, cls) +
      `<text x="${bx - 16}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">private</text>`;
  } else if (p.phase) {
    badge =
      `<circle cx="${bx - 8}" cy="${midY}" r="4.5" fill="none" stroke-width="1.4" class="glyph-stroke ${cls}"/>` +
      `<circle cx="${bx - 8}" cy="${midY}" r="1.5" class="glyph-fill ${cls}"/>` +
      `<text x="${bx - 19}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">${escapeXML(p.phase)}</text>`;
  } else if (p.stars != null) {
    badge =
      star(bx - 6, midY, 5.5, cls) +
      `<text x="${bx - 16}" y="${midY + 4}" text-anchor="end" class="badge ${cls}">${p.stars}</text>`;
  }

  const spine = `<path d="M${x + 1.75} ${y + 9} v${ROW_H - 18}" class="spine ${cls}" stroke-width="3.5" stroke-linecap="round"/>`;
  const iconSize = 36;
  const icon = projectIcon(p.slug, x + 10, y + (ROW_H - iconSize) / 2, iconSize);
  const title = `<text x="${x + 54}" y="${midY + 4.5}" class="row-title ${cls}">${escapeXML(p.name)}</text>`;
  const divider = `<line x1="${x + 142}" y1="${y + 13}" x2="${x + 142}" y2="${y + ROW_H - 13}" class="row-divider"/>`;
  const lines = wrap(p.desc, 585, 1);
  const desc = `<text x="${x + 154}" y="${midY + 4}" class="desc">${richDesc(lines[0])}</text>`;

  const body = `  <g class="card-group">
    <rect x="${x}" y="${y}" width="${ROW_W}" height="${ROW_H}" rx="10" class="card"/>
    <rect x="${x}" y="${y}" width="${ROW_W}" height="${ROW_H}" rx="10" fill="url(#${gid})" class="wash"/>
    ${spine}
    ${icon}
    ${title}
    ${divider}
    ${desc}
    ${badge}
  </g>`;

  return { gradDef, body, width: ROW_SVG_W, height: ROW_SVG_H };
}

// ---------------------------------------------------------------------------
// Per-card accent CSS (dark + light). Each SVG has a single card so we always
// use the c0 class and set its colours from this project's accent / light.
// ---------------------------------------------------------------------------
function accentRules(p) {
  const dark = (
    `.c0.title, .c0.row-title { fill: ${p.hint || p.accent}; } .c0.rule { fill: ${p.accent}; } ` +
    `.c0.featured-card { stroke: ${p.accent}; stroke-opacity: 0.24; stroke-width: 1.15; } ` +
    `.c0.spine { stroke: ${p.accent}; } .c0.badge { fill: ${p.accent}; } ` +
    `.c0.chip { stroke: ${p.accent}; } .c0.chip-label { fill: ${p.accent}; } ` +
    `.c0.glyph-fill { fill: ${p.accent}; } .c0.glyph-stroke { stroke: ${p.accent}; }` +
    (p.hint ? ` .spine-light { display: none; }` : "")
  );
  const light = (
    `.c0.title, .c0.row-title { fill: ${p.hintLight || p.light}; } .c0.rule { fill: ${p.light}; } ` +
    `.c0.featured-card { stroke: ${p.light}; stroke-opacity: 0.24; stroke-width: 1.15; } ` +
    `.c0.spine { stroke: ${p.light}; } .c0.badge { fill: ${p.light}; } ` +
    `.c0.chip { stroke: ${p.light}; } .c0.chip-label { fill: ${p.light}; } ` +
    `.c0.glyph-fill { fill: ${p.light}; } .c0.glyph-stroke { stroke: ${p.light}; }` +
    (p.hint ? ` .spine-dark { display: none; } .spine-light { display: inline; }` : "")
  );
  return { dark, light };
}

// ---------------------------------------------------------------------------
// Build the merged full-width synthetic-3D datasets card mirroring the CV's
// unified `cobot-atlas · relief-atlas` band (820 × 132).
// ---------------------------------------------------------------------------
const WIDE_W = 816;
const WIDE_H = 128;
const WIDE_SVG_W = WIDE_W + 2 * ROW_PAD_X; // 820
const WIDE_SVG_H = WIDE_H + 2 * ROW_PAD_Y; // 132

function buildMergedDatasetCard(datasets) {
  const x = ROW_PAD_X;
  const y = ROW_PAD_Y;
  const cls = "c0";
  const gid = "wash0";
  const accent = "#c084fc";
  const light = "#6b21a8";
  const grad = "#241733";
  const totalStars = datasets.reduce((sum, d) => sum + (d.stars ?? 0), 0);
  const totalDownloads = datasets.reduce((sum, d) => sum + (d.downloads ?? 0), 0);
  const fmtNum = (n) => Number(n).toLocaleString("en-US");
  const titleText = "cobot-atlas · relief-atlas";
  const descText =
    "Synthetic 3D pipelines & datasets: Cobot Atlas pairs a Python generator with 2,008 MIT robotics assets (HF & Zenodo DOIs); Relief Atlas builds a 10,079-item QA-gated disaster-relief mesh & splat manifest.";
  const tags = ["Synthetic Data", "Data Pipelines", "3D Meshes & Splats", "Embodied Agents / VLA", "Robotics"];

  const gradDef =
    `<radialGradient id="${gid}" cx="10%" cy="0%" r="120%">` +
      `<stop offset="0%" stop-color="${grad}" stop-opacity="0.92"/>` +
      `<stop offset="65%" stop-color="${grad}" stop-opacity="0"/></radialGradient>`;

  const bx = x + WIDE_W - PADR;
  const dlStr = fmtNum(totalDownloads);
  const dlX = bx;
  const starAnchorX = dlX - (dlStr.length * 7.5 + 34);
  const badge =
    downloadGlyph(dlX - 6, y + 23, cls) +
    `<text x="${dlX - 16}" y="${y + 28}" text-anchor="end" data-metric="downloads" class="badge ${cls}">${dlStr}</text>` +
    star(starAnchorX - 6, y + 23, 5.8, cls) +
    `<text x="${starAnchorX - 16}" y="${y + 28}" text-anchor="end" data-metric="stars" class="badge ${cls}">${totalStars}</text>` +
    datasetPlates(starAnchorX - 54, y + 23, cls) +
    `<text x="${starAnchorX - 64}" y="${y + 28}" text-anchor="end" class="badge ${cls}">datasets</text>`;

  // Both dataset medallions side by side at the head of the merged card.
  const iconSize = 38;
  const iconA = projectIcon("cobot-atlas", x + PADL - 3, 8, iconSize);
  const iconB = projectIcon("relief-atlas", x + PADL - 3 + iconSize + 5, 8, iconSize);
  const icons = iconA || iconB ? `${iconA}${iconB}` : "";
  const titleX = x + PADL + (icons ? iconSize * 2 + 16 : 0);
  const title = `<text x="${titleX}" y="${y + 34}" class="title ${cls}">${escapeXML(titleText)}</text>`;
  const rule = `<rect x="${titleX}" y="${y + 42}" width="44" height="2.5" rx="1.25" class="rule ${cls}"/>`;
  const lines = wrap(descText, WIDE_W - PADL - PADR, 2);
  const desc = lines
    .map((ln, k) => `<text x="${x + PADL}" y="${y + 64 + k * 17}" class="desc">${richDesc(ln)}</text>`)
    .join("\n    ");

  let cx = x + PADL;
  const chipY = y + WIDE_H - 34;
  const chips = tags
    .map((s) => {
      const w = Math.round(s.length * 6.4 + 14);
      const el =
        `<g><rect x="${cx}" y="${chipY}" width="${w}" height="${CHIP_H}" rx="6" class="chip ${cls}"/>` +
        `<text x="${cx + w / 2}" y="${chipY + 14.5}" text-anchor="middle" class="chip-label ${cls}">${escapeXML(s)}</text></g>`;
      cx += w + 7;
      return el;
    })
    .join("\n    ");

  const spine = `<path d="M${x + 1.5} ${y + 12} v${WIDE_H - 24}" class="spine ${cls}" stroke-width="${SPINE_W}" stroke-linecap="round"/>`;
  const body = `  <g class="card-group">
    <rect x="${x}" y="${y}" width="${WIDE_W}" height="${WIDE_H}" rx="14" class="card featured-card ${cls}"/>
    <rect x="${x}" y="${y}" width="${WIDE_W}" height="${WIDE_H}" rx="14" fill="url(#${gid})" class="wash"/>
    ${spine}
    ${icons}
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
// Assemble + write one SVG per flagship/supporting project plus the merged
// full-width synthetic-3D datasets card.
// ---------------------------------------------------------------------------
mkdirSync(ASSETS_DIR, { recursive: true });

function renderCardSvg({ width, height, aria, gradDef, body, dark, light }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXML(aria)}">
  <defs>
    ${gradDef}
  </defs>
  <style>
    :root { color-scheme: light dark; }
    .card       { fill: #0d1117; fill-opacity: 1; stroke: #ffffff; stroke-opacity: 0.09; stroke-width: 1; }
    .title      { font: 700 17px ui-monospace, SFMono-Regular, Menlo, monospace; }
    .row-title  { font: 700 14px ui-monospace, SFMono-Regular, Menlo, monospace; }
    .row-divider{ stroke: #ffffff; stroke-opacity: 0.10; stroke-width: 1; }
    .desc       { font: 400 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #9da7b3; }
    .badge      { font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; }
    .chip       { fill: #0d1117; fill-opacity: 0.6; stroke-width: 1.3; }
    .chip-label { font: 600 9.6px ui-monospace, SFMono-Regular, Menlo, monospace; }
    ${dark}
    text { paint-order: stroke; stroke: #0d1117; stroke-width: 2.6; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #ffffff; }
      .card { fill: #ffffff; fill-opacity: 1; stroke: #0b1f2a; stroke-opacity: 0.1; }
      .row-divider { stroke: #0b1f2a; stroke-opacity: 0.12; }
      /* The accent wash is a dark-mode bloom; on white it only muddies the
         card, so hide it entirely in light mode (the accent spine + title
         carry the colour there). */
      .wash { display: none; }
      .desc { fill: #57606a; }
      .chip { fill: #ffffff; fill-opacity: 0.7; }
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
