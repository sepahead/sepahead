// Self-contained character-step typing. SVG remains readable without animation.
import { readFileSync, writeFileSync } from "node:fs";
import { escapeXML, MONO } from "./tokens.mjs";

const lines = [
  "Formal Verification · Knowledge Graphs · Agent Harnesses",
  "LLM/VLM Evaluation · World Models · Data Provenance",
  "PID · Computational Neuroscience · Robotics · 3D",
];
const description = "Sepehr Mahmoudian is a Senior Research Scientist in Berlin working across formal methods and verification (Lean, SMT), computational neuroscience, and applied AI: domain-specific AI agents and custom harnesses, knowledge graphs, Graph RAG, LLM/VLM and world-model evaluation, Partial Information Decomposition, data provenance, model validation, robotics, and multimodal 3D perception. Primary languages: Rust and Python. Building on GitHub since 2014.";
const advance = 11;
// CV neuron -> human/robot hands art (scholar cropped out), used as a quiet
// blended backdrop behind the right side of the hero. The scholar lives on the
// charts instead.
const codexUri = `data:image/jpeg;base64,${readFileSync(
  new URL("../assets/motif-neuron.jpg", import.meta.url)
).toString("base64")}`;

function render(theme) {
  const dark = theme === "dark";
  const ink = dark ? "#c9d1d9" : "#1f2328";
  const muted = dark ? "#8b949e" : "#57606a";
  const accent = dark ? "#22d3ee" : "#0891b2";
  // Wordmark accent: dark uses the Deus Ex: Human Revolution amber-gold with a
  // cyan cursor and meta, plus a faint HUD scanline texture over the art.
  const mark = dark ? "#e8b24a" : accent;
  const rule = dark ? "#3a4350" : "#d0d7de";
  const pct = (seconds) => `${Number((seconds / 15 * 100).toFixed(4))}%`;
  // Knock the white paper out of the codex JPEG so only the ink remains. On
  // dark, tint it bright ice-cyan with a soft glow to match the accent; on
  // light, keep its own ink colours.
  // Dual-tone art: amber-gold ink with a cyan rim glow, echoing the DXHR HUD.
  const codexMatrix = dark
    ? "0 0 0 0 0.94  0 0 0 0 0.72  0 0 0 0 0.32  -0.55 -0.55 -0.55 1.15 0"
    : "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.55 -0.55 -0.55 1.15 0";
  const codexCyanMatrix = dark
    ? "0 0 0 0 0.16  0 0 0 0 0.80  0 0 0 0 0.96  -0.55 -0.55 -0.55 1.15 0"
    : "";
  const codexOpacity = dark ? 0.86 : 0.78;
  // Art sits 4px higher so it breathes above the meta line.
  const artY = 0;
  const animations = lines.map((line, index) => {
    const n = index + 1;
    const start = index * 5;
    const width = line.length * advance;
    return `
    .seq${n} { animation: seq${n} 15s linear infinite; }
    .type${n} { animation: type${n} 15s steps(${line.length}, end) infinite; }
    .cur${n} { animation: cursor${n} 15s steps(${line.length}, end) infinite, blink 1s steps(1) infinite; }
    @keyframes seq${n} {
      0%, ${pct(start)} { opacity: 0; }
      ${pct(start + .01)}, ${pct(start + 4.6)} { opacity: 1; }
      ${pct(start + 4.9)}, 100% { opacity: 0; }
    }
    @keyframes type${n} {
      0%, ${pct(start)} { width: 0; }
      ${pct(start + 1.8)}, ${pct(start + 4.9)} { width: ${width}px; }
      ${pct(start + 4.99)}, 100% { width: 0; }
    }
    @keyframes cursor${n} {
      0%, ${pct(start)} { visibility: hidden; transform: translateX(-${width}px); }
      ${pct(start + .01)} { visibility: visible; transform: translateX(-${width}px); }
      ${pct(start + 1.8)}, ${pct(start + 4.6)} { visibility: visible; transform: translateX(0); }
      ${pct(start + 4.9)}, 100% { visibility: hidden; transform: translateX(0); }
    }`;
  }).join("\n");
  const clips = lines.map((line, index) => `    <clipPath id="typing-${index + 1}" clipPathUnits="userSpaceOnUse"><rect x="40" y="96" width="${line.length * advance}" height="36" class="type-window type${index + 1}"/></clipPath>`).join("\n");
  const roles = lines.map((line, index) => {
    const n = index + 1;
    const width = line.length * advance;
    return `  <text x="40" y="124" textLength="${width}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typing-${n})" class="role seq${n}" opacity="${index === 0 ? 1 : 0}">${escapeXML(line)}</text>
  <rect x="${40 + width}" y="108" width="9" height="20" rx="1" visibility="hidden" class="role-cur cur${n}"/>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 176" width="860" height="176" role="img" aria-label="${escapeXML(description)}">
  <title>Sepehr Mahmoudian — Senior Research Scientist, Berlin</title>
  <desc>${escapeXML(description)}</desc>
  <style>
    .wordmark { font: 700 40px ${MONO}; fill: ${mark}; letter-spacing: -1px; }
    .scanlines { opacity: 0; }
    @media (prefers-color-scheme: dark) { .scanlines { opacity: 0.09; } }
    .role { font: 500 19px ${MONO}; fill: ${ink}; }
    .meta { font: 400 13px ${MONO}; fill: ${muted}; }
    .role-cur { visibility: hidden; fill: ${dark ? "#22d3ee" : ink}; }
    .sweep { transform: translateX(0); animation: sweep 3.2s linear infinite; }
    @keyframes sweep { from { transform: translateX(-100px); } to { transform: translateX(620px); } }
    @keyframes blink { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }
${animations}
    @media (prefers-reduced-motion: reduce) {
      .seq1, .seq2, .seq3, .cur1, .cur2, .cur3 { animation: none; }
      .type-window, .sweep { animation: none; }
      .cur1, .cur2, .cur3, .sweep { visibility: hidden; }
    }
  </style>
  <defs>
${clips}
    <clipPath id="underline"><rect x="40" y="83" width="500" height="6" rx="3"/></clipPath>
    <linearGradient id="sweep"><stop offset="0" stop-color="${dark ? "#f2c86b" : accent}" stop-opacity="0"/><stop offset=".5" stop-color="${dark ? "#f2c86b" : accent}"/><stop offset="1" stop-color="${dark ? "#f2c86b" : accent}" stop-opacity="0"/></linearGradient>
    <pattern id="hudScan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#e8b24a"/></pattern>
    <filter id="codexCyan" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${codexCyanMatrix || codexMatrix}"/></filter>
    <radialGradient id="codexFade" gradientUnits="userSpaceOnUse" cx="800" cy="84" r="320">
      <stop offset="0" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="0.62" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <mask id="codexMask"><rect x="0" y="0" width="860" height="176" fill="url(#codexFade)"/></mask>
    <filter id="codexInk" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${codexMatrix}"/></filter>
    <filter id="codexGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5"/></filter>
  </defs>
  ${dark ? `<g opacity="0.38" filter="url(#codexGlow)"><image href="${codexUri}" x="566" y="${artY}" width="410" height="168" preserveAspectRatio="xMidYMid meet" mask="url(#codexMask)" filter="url(#codexCyan)"/></g>` : ""}
  <image href="${codexUri}" x="566" y="${artY}" width="410" height="168" preserveAspectRatio="xMidYMid meet" mask="url(#codexMask)" filter="url(#codexInk)" opacity="${codexOpacity}"/>
  ${dark ? `<rect x="566" y="${artY}" width="294" height="168" fill="url(#hudScan)" class="scanlines" mask="url(#codexMask)" pointer-events="none"/>` : ""}
  <text x="40" y="68" class="wordmark" textLength="500" lengthAdjust="spacingAndGlyphs">Sepehr Mahmoudian</text>
  <line x1="40" y1="86" x2="540" y2="86" stroke="${rule}" stroke-width="2"/>
  <g clip-path="url(#underline)"><rect x="0" y="83" width="120" height="6" fill="url(#sweep)" class="sweep"/></g>
${roles}
  <text x="40" y="158" class="meta">High Energy  ·  High Agency  ·  Takes Initiative  ·  Consistent</text>
</svg>
`;
}

// Standalone transparent strip (same knocked-out codex art) for the Pages hero
// CSS backdrop, one file per theme so no in-image media query is needed.
function renderCodexStrip(theme) {
  const dark = theme === "dark";
  const matrix = dark
    ? "0 0 0 0 0.94  0 0 0 0 0.72  0 0 0 0 0.32  -0.55 -0.55 -0.55 1.15 0"
    : "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.55 -0.55 -0.55 1.15 0";
  const cyanMatrix = dark
    ? "0 0 0 0 0.16  0 0 0 0 0.80  0 0 0 0 0.96  -0.55 -0.55 -0.55 1.15 0"
    : matrix;
  const artY = -4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 190" width="900" height="190">
  <defs>
    <radialGradient id="codexFade" gradientUnits="userSpaceOnUse" cx="760" cy="95" r="420">
      <stop offset="0" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="0.62" stop-color="#ffffff" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <mask id="codexMask"><rect x="0" y="0" width="900" height="190" fill="url(#codexFade)"/></mask>
    <filter id="codexInk" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${matrix}"/></filter>
    <filter id="codexGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="codexCyan" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${cyanMatrix}"/></filter>
    <pattern id="hudScan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#e8b24a"/></pattern>
  </defs>
  ${dark ? `<g opacity="0.38" filter="url(#codexGlow)"><image href="${codexUri}" x="375" y="${artY}" width="730" height="190" preserveAspectRatio="xMidYMid meet" mask="url(#codexMask)" filter="url(#codexCyan)"/></g>` : ""}
  <image href="${codexUri}" x="375" y="${artY}" width="730" height="190" preserveAspectRatio="xMidYMid meet" mask="url(#codexMask)" filter="url(#codexInk)" opacity="${dark ? 0.86 : 0.82}"/>
  ${dark ? `<rect x="375" y="${artY}" width="525" height="190" fill="url(#hudScan)" opacity="0.09" mask="url(#codexMask)"/>` : ""}
</svg>
`;
}

for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`../assets/hero-${theme}.svg`, import.meta.url), render(theme));
  writeFileSync(
    new URL(`../assets/codex-strip-${theme}.svg`, import.meta.url),
    renderCodexStrip(theme)
  );
}
