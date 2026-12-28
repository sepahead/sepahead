#!/usr/bin/env node
// scripts/weekdays.mjs
// Generates assets/weekdays.svg from live GitHub contribution data — styled
// as a Haute-Maroquinerie embossed-leather horological folio card matching
// private_CV's Page 3 weekday rhythm & chronometer aesthetic (Haft-Rang jewel
// palette, concentric astrolabe degree ring, Mina-Khani silk watermark,
// 28-SPI couture saddle stitching, 3-zone metallic crowns, and alternating
// mineral-parchment legend pills). Zero npm dependencies.

import { mkdirSync } from "node:fs";
import { writeThemedPair } from "./theme-split.mjs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CV,
  MONO,
  SANS,
  escapeXML,
  folioCSS,
  folioFrameMarkup,
  folioGradientDefs,
  minaKhaniPattern,
  regDiamond,
} from "./tokens.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "..", "assets", "weekdays.svg");
const USERNAME = process.env.GH_USERNAME || "sepahead";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Haft-Rang mineral weekday palette synchronized 1:1 with private_CV
// portfolio_page.tex (wdA..wdG in light mode, luminous jewel counterparts in dark).
const DAY_COLORS_DARK = [
  "#5a8ab5", // Mon: lapis slate
  "#68b0d4", // Tue: cerulean teal
  "#4ec6c2", // Wed: Persian turquoise
  "#6eb88d", // Thu: sage malachite
  "#e6b647", // Fri: burnished saffron-gold
  "#d48f6c", // Sat: warm terracotta-copper
  "#b496d8", // Sun: royal amethyst
];
const DAY_COLORS_LIGHT = [
  "#1f3143", // Mon: wdA deep Prussian
  "#2f506a", // Tue: wdB lapis blue
  "#256867", // Wed: wdC Persian turquoise
  "#4f6f5b", // Thu: wdD cypress sage
  "#976f25", // Fri: wdE burnished saffron
  "#7c523e", // Sat: wdF terracotta umber
  "#604c76", // Sun: wdG royal plum
];

const WINDOW_DAYS = 500;
const DAY_MS = 24 * 60 * 60 * 1000;

const TZ = process.env.CHART_TZ || "Europe/Berlin";
const tzDateParts = () =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(new Date())
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, Number(p.value)])
  );

const toMonFirst = (jsDow) => (Number(jsDow) + 6) % 7;

const FRAGMENT_URL = (login, year) =>
  year === undefined
    ? `https://github.com/users/${encodeURIComponent(login)}/contributions`
    : `https://github.com/users/${encodeURIComponent(login)}/contributions?from=${year}-01-01`;

const parseTipCount = (tipText) => {
  if (/^\s*No contributions\b/i.test(tipText)) return 0;
  const m = tipText.match(/([\d,]+)\s+contributions?\b/i);
  if (!m) throw new Error(`unrecognised contribution tool-tip: ${tipText.slice(0, 120)}`);
  return Number(m[1].replace(/,/g, ""));
};

async function parseFragment(html) {
  const dates = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]);
  const tipBlocks = [...html.matchAll(/<tool-tip[^>]*>([\s\S]*?)<\/tool-tip>/g)].map((m) => m[1].trim());
  if (dates.length === 0) throw new Error("no data-date cells found in contributions fragment");
  if (tipBlocks.length !== dates.length) {
    throw new Error(
      `tool-tip count (${tipBlocks.length}) != date count (${dates.length}); contributions markup cannot be paired safely`
    );
  }
  return dates.map((date, i) => {
    const d = new Date(date + "T00:00:00Z");
    return {
      date,
      count: parseTipCount(tipBlocks[i]),
      weekday: Number.isNaN(d.getTime()) ? -1 : toMonFirst(d.getUTCDay()),
      precise: true,
    };
  });
}

async function fetchFragmentHtml(login, year, fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(FRAGMENT_URL(login, year), {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; sepahead-profile-weekdays-chart/1.0)",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`contributions fragment ${res.status}: ${body.slice(0, 160)}`);
  }
  return res.text();
}

async function fetchDailyCounts(login, fetchImpl = globalThis.fetch) {
  const today = tzDateParts();
  const currentYear = today.year;
  const earliest = new Date(Date.UTC(today.year, today.month - 1, today.day) - (WINDOW_DAYS - 1) * DAY_MS);
  const years = new Set([currentYear]);
  for (let y = earliest.getUTCFullYear(); y < currentYear; y += 1) years.add(y);
  const ordered = [...years].sort((a, b) => a - b);
  console.log(`[weekdays] fetching ${ordered.length} fragment(s) for year(s): ${ordered.join(", ")}`);
  const parts = [];
  for (const y of ordered) {
    const html = await fetchFragmentHtml(login, y === currentYear ? undefined : y, fetchImpl);
    parts.push(...(await parseFragment(html)));
  }
  return parts;
}

function aggregate(daily) {
  const cellByDate = new Map();
  for (const cell of daily) {
    if (cell.date) cellByDate.set(cell.date, cell);
  }
  const deduped = [...cellByDate.values()];
  const allDates = deduped.map((d) => d.date).filter(Boolean).sort();
  const newest = allDates[allDates.length - 1];
  const newestMs = newest ? Date.parse(newest + "T00:00:00Z") : Date.now();
  const cutoffMs = newestMs - (WINDOW_DAYS - 1) * DAY_MS;

  const weekdayTotal = new Array(7).fill(0);
  let used = 0;
  for (const cell of deduped) {
    const t = cell.date ? Date.parse(cell.date + "T00:00:00Z") : NaN;
    if (Number.isNaN(t) || t < cutoffMs || t > newestMs) continue;
    if (cell.weekday >= 0 && cell.weekday < 7) {
      weekdayTotal[cell.weekday] += cell.count;
      used += 1;
    }
  }
  const perDay = DAY_LABELS.map((label, i) => ({ label, total: weekdayTotal[i] }));
  const peakTotal = perDay.reduce((m, d) => Math.max(m, d.total), 0);
  const grandTotal = perDay.reduce((s, d) => s + d.total, 0);

  const byDate = new Map();
  for (const cell of deduped) {
    const t = cell.date ? Date.parse(cell.date + "T00:00:00Z") : NaN;
    if (Number.isNaN(t) || t > newestMs) continue;
    byDate.set(cell.date, cell.count);
  }
  let streak = 0;
  let cursor = newestMs;
  if (newest && (byDate.get(newest) ?? 0) === 0) cursor -= DAY_MS;
  while (true) {
    const ds = new Date(cursor);
    const key = `${ds.getUTCFullYear()}-${String(ds.getUTCMonth() + 1).padStart(2, "0")}-${String(ds.getUTCDate()).padStart(2, "0")}`;
    if ((byDate.get(key) ?? 0) > 0) {
      streak += 1;
      cursor -= DAY_MS;
    } else break;
  }

  return { perDay, peakTotal, grandTotal, streak, windowDays: WINDOW_DAYS, cellsUsed: used };
}

// ---------------------------------------------------------------------------
// Render SVG: Horological Stitched-Leather Donut Chart (760 × 340).
// ---------------------------------------------------------------------------
const W = 760;
const H = 340;
const CX = 200;
const CY = 190;
const R_OUT = 120;
const R_IN = 78;
const GAP_FRAC = 0.0045;
const LEGEND_X = 398;
const LEGEND_W = 314;
const LEGEND_TOP = 100;
const LEGEND_ROW_H = 29;

const ringPoint = (frac, rad) => {
  const ang = -Math.PI / 2 + frac * 2 * Math.PI;
  return { x: CX + rad * Math.cos(ang), y: CY + rad * Math.sin(ang) };
};

const describeSlice = (pct0, pct1) => {
  const sweep = pct1 - pct0;
  const large = sweep > 0.5 ? 1 : 0;
  const o0 = ringPoint(pct0, R_OUT);
  const o1 = ringPoint(pct1, R_OUT);
  const i1 = ringPoint(pct1, R_IN);
  const i0 = ringPoint(pct0, R_IN);
  return [
    `M ${o0.x.toFixed(2)} ${o0.y.toFixed(2)}`,
    `A ${R_OUT} ${R_OUT} 0 ${large} 1 ${o1.x.toFixed(2)} ${o1.y.toFixed(2)}`,
    `L ${i1.x.toFixed(2)} ${i1.y.toFixed(2)}`,
    `A ${R_IN} ${R_IN} 0 ${large} 0 ${i0.x.toFixed(2)} ${i0.y.toFixed(2)}`,
    "Z",
  ].join(" ");
};

function renderSVG(model) {
  const { perDay, peakTotal, grandTotal, streak, warning, windowDays } = model;
  const fCss = folioCSS("wd");

  const slices = perDay.map((day, i) => {
    const pct = grandTotal > 0 ? day.total / grandTotal : 0;
    return {
      ...day,
      pct,
      pctLabel: (pct * 100).toFixed(1),
      isPeak: day.total > 0 && day.total === peakTotal,
      index: i,
    };
  });

  let acc = 0;
  const arcs = slices.map((s) => {
    const start = acc;
    acc += s.pct;
    const end = acc;
    const g = s.pct > 0 ? GAP_FRAC / 2 : 0;
    return { ...s, start: start + g, end: Math.max(start + g, end - g) };
  });

  const slicePaths = arcs
    .map((s, i) => {
      const d = describeSlice(s.start, s.end);
      const begin = `${(0.15 + i * 0.09).toFixed(2)}s`;
      const title = `${s.label}: ${s.total} contributions · ${(s.pct * 100).toFixed(1)}% of the last ${windowDays} days`;
      const titleEsc = escapeXML(title);
      const cls = `slice day-${i}${s.isPeak ? " slice-peak" : ""}`;
      const transformOrigin = `${CX} ${CY}`;
      return `<path d="${d}" class="${cls}" style="transform-origin:${transformOrigin};opacity:1" transform="scale(1)"><title>${titleEsc}</title>${
        s.isPeak
          ? `<animate attributeName="opacity" values="1;0.74;1" dur="2.8s" begin="1.3s" repeatCount="indefinite"/>`
          : ""
      }<animateTransform attributeName="transform" type="scale" values="0.84;1" begin="${begin}" dur="0.55s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.2 0.8 0.2 1"/>${
        !s.isPeak
          ? `<animate attributeName="opacity" values="0;1" begin="${begin}" dur="0.55s" fill="freeze"/>`
          : ""
      }</path>`;
    })
    .join("\n    ");

  const MID_R = (R_OUT + R_IN) / 2;
  const sliceLabels = arcs
    .map((s) => {
      if (s.end - s.start < 0.05) return "";
      const mid = (s.start + s.end) / 2;
      const p = ringPoint(mid, MID_R);
      return `<text x="${p.x.toFixed(2)}" y="${(p.y + 4).toFixed(2)}" text-anchor="middle" class="slice-label">${escapeXML(s.label)}</text>`;
    })
    .join("\n    ");

  // Horological astrolabe outer ring + 12 calibrated degree ticks + 4 cardinal diamonds
  const dialTicks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const r0 = i % 3 === 0 ? R_OUT + 4 : R_OUT + 6;
    const r1 = R_OUT + 10.5;
    return `<line x1="${(CX + r0 * Math.cos(a)).toFixed(1)}" y1="${(CY + r0 * Math.sin(a)).toFixed(1)}" x2="${(CX + r1 * Math.cos(a)).toFixed(1)}" y2="${(CY + r1 * Math.sin(a)).toFixed(1)}" class="dial-tick"/>`;
  }).join("\n    ");

  const dialCardinals = [0, 90, 180, 270]
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      const r = R_OUT + 13;
      return regDiamond(CX + r * Math.cos(a), CY + r * Math.sin(a), 2.8, "dial-diamond");
    })
    .join("\n    ");

  const fmtN = (n) => Number(n).toLocaleString("en-US");
  const centerNum = grandTotal > 0 ? escapeXML(fmtN(grandTotal)) : "0";
  const centerSub = grandTotal > 0 ? `${windowDays} DAYS` : "NO DATA";
  const streakLine =
    streak > 0
      ? `<text x="${CX}" y="${CY + 37}" text-anchor="middle" class="center-streak">${streak}-day streak</text>`
      : "";
  const centerLabel = `<circle cx="${CX}" cy="${CY}" r="${R_IN - 4}" class="dial-inner-ring"/>
    <text x="${CX}" y="${CY - 12}" text-anchor="middle" class="center-num">${centerNum}</text>
    <line x1="${CX - 22}" y1="${CY - 1}" x2="${CX + 22}" y2="${CY - 1}" class="center-rule"/>
    <text x="${CX}" y="${CY + 14}" text-anchor="middle" class="center-sub">${escapeXML(centerSub)}</text>
    ${streakLine}`;

  // Alternating weekday legend pills matching portfolio_page.tex (\wdkey)
  const legendRows = slices
    .map((s, i) => {
      const y = LEGEND_TOP + i * LEGEND_ROW_H;
      const rowCls = i % 2 === 0 ? "legend-pill-a" : "legend-pill-b";
      const cls = `legend-label${s.isPeak ? " legend-peak" : ""}`;
      const valCls = `legend-val${s.isPeak ? " legend-peak" : ""}`;
      const barW = Math.max(4, Math.round(s.pct * 165));
      return `<g class="legend-row">
      <rect x="${LEGEND_X}" y="${y - 14}" width="${LEGEND_W}" height="23" rx="5.5" class="${rowCls}${s.isPeak ? " legend-pill-peak" : ""}"/>
      <rect x="${LEGEND_X + 10}" y="${y - 7.5}" width="14" height="10" rx="2.5" class="legend-swatch day-${i}${s.isPeak ? " swatch-peak" : ""}"/>
      <text x="${LEGEND_X + 34}" y="${y + 1.5}" class="${cls}">${escapeXML(s.label)}</text>
      <rect x="${LEGEND_X + 82}" y="${y - 4.5}" width="${barW}" height="4" rx="2" class="legend-bar day-${i}"/>
      <text x="${LEGEND_X + LEGEND_W - 14}" y="${y + 1.5}" text-anchor="end" class="${valCls}">${s.pctLabel}%</text>
    </g>`;
    })
    .join("\n    ");

  const placeholderRing =
    grandTotal === 0
      ? `<circle cx="${CX}" cy="${CY}" r="${(R_OUT + R_IN) / 2}" fill="none" stroke="${CV.hairlineDark}" stroke-width="${R_OUT - R_IN}" stroke-opacity="0.5"/>`
      : "";

  const subtitleText =
    grandTotal > 0
      ? `${fmtN(grandTotal)} contributions · last ${windowDays} days`
      : `last ${windowDays} days`;

  const warningBanner = warning
    ? `<text x="${W / 2}" y="${H - 14}" text-anchor="middle" class="warning">${escapeXML(warning)}</text>`
    : "";

  const peakLabel = peakTotal > 0 ? slices.find((s) => s.isPeak)?.label : null;
  const aria =
    grandTotal > 0
      ? `Weekday contribution share over the last ${windowDays} days: ${grandTotal} total, peak ${peakLabel} at ${(slices.find((s) => s.isPeak)?.pct * 100).toFixed(1)}%`
      : `Weekday contribution share over the last ${windowDays} days: no data`;

  const dayCssDark = DAY_COLORS_DARK.map((c, i) => `.day-${i} { fill: ${c}; }`).join(" ");
  const dayCssLight = DAY_COLORS_LIGHT.map((c, i) => `.day-${i} { fill: ${c}; }`).join(" ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXML(aria)}">
  <defs>
    ${folioGradientDefs("wd")}
    ${minaKhaniPattern("wdMina", "silk-stroke", "silk-dot")}
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .title { font: 700 13.5px ${SANS}; fill: ${CV.bannerChampagne}; letter-spacing: 2.2px; }
    .subtitle { font: 500 11.5px ${SANS}; fill: #9baab9; letter-spacing: 0.3px; }
    .head-seam { stroke: ${CV.bannerGold}; stroke-opacity: 0.34; stroke-width: 0.75; stroke-dasharray: 2.8 2.8; stroke-linecap: round; }
    .dial-outer { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.36; stroke-width: 1; }
    .dial-track { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.28; stroke-width: 2.4; stroke-dasharray: 1 5.2; }
    .dial-inner-ring { fill: #0a1420; fill-opacity: 0.78; stroke: ${CV.bannerGold}; stroke-opacity: 0.35; stroke-width: 0.85; }
    .dial-tick { stroke: ${CV.bannerGold}; stroke-opacity: 0.48; stroke-width: 0.9; stroke-linecap: round; }
    .dial-diamond { fill: ${CV.bannerChampagne}; opacity: 0.78; }
    .center-num { font: 700 28px ${SANS}; fill: ${CV.turquoise[0]}; letter-spacing: -0.5px; }
    .center-rule { stroke: ${CV.bannerGold}; stroke-opacity: 0.65; stroke-width: 1.2; stroke-linecap: round; }
    .center-sub { font: 700 9.5px ${SANS}; fill: #9baab9; letter-spacing: 1.8px; }
    .center-streak { font: 700 11.5px ${SANS}; fill: ${CV.bannerChampagne}; letter-spacing: 0.3px; }
    .legend-pill-a { fill: #122236; fill-opacity: 0.86; stroke: ${CV.bannerGold}; stroke-opacity: 0.20; stroke-width: 0.75; }
    .legend-pill-b { fill: #0e1b2c; fill-opacity: 0.78; stroke: ${CV.bannerGold}; stroke-opacity: 0.14; stroke-width: 0.75; }
    .legend-pill-peak { stroke: ${CV.bannerChampagne}; stroke-opacity: 0.56; stroke-width: 1; }
    .legend-label { font: 700 12px ${SANS}; fill: ${CV.bannerIvory}; letter-spacing: 0.2px; }
    .legend-val { font: 600 12px ${SANS}; fill: #b8c6d4; font-variant-numeric: tabular-nums; }
    .legend-peak { font-weight: 700; fill: ${CV.bannerChampagne}; }
    .legend-swatch { fill-opacity: 0.88; }
    .legend-bar { fill-opacity: 0.72; }
    .swatch-peak { fill-opacity: 1; }
    .slice-label { font: 700 11.5px ${SANS}; fill: #0a1420; stroke: none; }
    .warning { font: 500 10.5px ${SANS}; fill: ${CV.headerGold}; }
    .slice { fill-opacity: 0.90; stroke: #0d1826; stroke-width: 1; }
    .slice-peak { fill-opacity: 1; filter: url(#glow); }
    ${dayCssDark}
    text { paint-order: stroke; stroke: #0d1826; stroke-width: 2; stroke-linejoin: round; }
    @media (prefers-color-scheme: light) {
      text { stroke: #fbf9f3; }
      ${fCss.light}
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .title { fill: ${CV.prussianInk}; }
      .subtitle { fill: ${CV.mutedLight}; }
      .head-seam { stroke: #9c7e47; stroke-opacity: 0.45; }
      .dial-outer { stroke: #8d764c; stroke-opacity: 0.45; }
      .dial-track { stroke: #9c7e47; stroke-opacity: 0.42; }
      .dial-inner-ring { fill: #f7f3e9; fill-opacity: 0.92; stroke: #9c7e47; stroke-opacity: 0.46; }
      .dial-tick { stroke: #1f3f60; stroke-opacity: 0.46; }
      .dial-diamond { fill: ${CV.bronze[1]}; opacity: 0.85; }
      .center-num { fill: ${CV.turquoise[1]}; }
      .center-rule { stroke: ${CV.headerGold}; stroke-opacity: 0.8; }
      .center-sub { fill: ${CV.mutedLight}; }
      .center-streak { fill: ${CV.bronze[1]}; }
      .legend-pill-a { fill: #f6f8f8; fill-opacity: 0.96; stroke: #b8c1c7; stroke-opacity: 0.65; }
      .legend-pill-b { fill: #ebf0f1; fill-opacity: 0.96; stroke: #b8c1c7; stroke-opacity: 0.65; }
      .legend-pill-peak { stroke: ${CV.bronze[1]}; stroke-opacity: 0.72; }
      .legend-label { fill: ${CV.prussianInk}; }
      .legend-val { fill: ${CV.mutedLight}; }
      .legend-peak { fill: ${CV.turquoise[1]}; }
      .slice { fill-opacity: 0.94; stroke: #fbf9f3; stroke-width: 1.2; }
      .slice-label { fill: #faf8f2; stroke: none; }
      .warning { fill: ${CV.bronze[1]}; }
      ${dayCssLight}
    }
    @media (prefers-reduced-motion: reduce) {
      animate, animateTransform { display: none; }
    }
  </style>
  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: W - 1, h: H - 1, rx: 16, welt: 5.5, idPrefix: "wd", patternId: "wdMina", crownInset: 28, crownHalfH: 1.1 })}
  ${regDiamond(34, 32, 3.6)}
  <text x="46" y="36.5" class="title">WEEKDAY CADENCE</text>
  <text x="${W - 34}" y="36" text-anchor="end" class="subtitle">${escapeXML(subtitleText)}</text>
  <line x1="28" y1="50" x2="${W - 28}" y2="50" class="head-seam"/>
  <g class="donut">
    <circle cx="${CX}" cy="${CY}" r="${R_OUT + 13}" class="dial-outer"/>
    <circle cx="${CX}" cy="${CY}" r="${R_OUT + 7}" class="dial-track"/>
    ${dialTicks}
    ${dialCardinals}
    ${placeholderRing}
    ${slicePaths}
    ${sliceLabels}
    ${centerLabel}
  </g>
  <g class="legend">
    ${legendRows}
  </g>
  ${warningBanner}
</svg>`;
}

async function loadModel(login = USERNAME, fetchImpl = globalThis.fetch) {
  const daily = await fetchDailyCounts(login, fetchImpl);
  console.log(`[weekdays] parsed ${daily.length} day cells. precise=${daily.every((d) => d.precise)}`);
  const model = aggregate(daily);
  if (model.cellsUsed !== WINDOW_DAYS) {
    throw new Error(`expected ${WINDOW_DAYS} distinct daily cells, parsed ${model.cellsUsed}; refusing to publish a partial chart`);
  }
  if (!(model.grandTotal > 0)) {
    throw new Error("parsed 0 total contributions, likely a contributions-page markup change; refusing to publish a blank chart");
  }
  console.log(
    `[weekdays] built ${model.perDay.length}-bar model over last ${model.windowDays} days ` +
      `(${model.cellsUsed} cells summed); total=${model.grandTotal}; peak=${model.peakTotal}.`
  );
  return model;
}

async function main() {
  console.log(`[weekdays] fetching contributions fragment for ${USERNAME}…`);
  const model = await loadModel();
  const svg = renderSVG(model);
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeThemedPair(OUT_PATH, svg);
  console.log(`[weekdays] wrote ${OUT_PATH} (${svg.length} bytes)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((err) => {
    console.error("[weekdays] FATAL:", err?.message ?? err);
    process.exit(1);
  });
}

export {
  WINDOW_DAYS,
  aggregate,
  fetchDailyCounts,
  fetchFragmentHtml,
  loadModel,
  parseFragment,
  parseTipCount,
  renderSVG,
};
