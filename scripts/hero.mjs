// scripts/hero.mjs
// Self-contained Haute-Maroquinerie Prussian Sapphire leather masthead directly
// matching Page 1 of private_CV/final_generic: 8-point girih rosette damask,
// lotus-fan palmette guard bands, double satin-brass tooling rails, 22-SPI
// waxed-gold saddle stitching, right-fading double-stitched brass seam,
// recessed obsidian-sapphire credential pocket, and a live calligraphy chamber
// where the personal "SM" signature monogram + reed-pen flourish draw smoothly
// stroke-by-stroke (zero terminal typing effect, zero Morning Star / North Star,
// reduced-motion safe, zero external dependencies).

import { writeFileSync } from "node:fs";
import {
  CV,
  SANS,
  SERIF,
  SIGNATURE_FLOURISH,
  SIGNATURE_STROKES,
  crownGradientDefs,
  crownMarkup,
  escapeXML,
  girihRosettePattern,
  lotusFanPattern,
} from "./tokens.mjs";

const lines = [
  "Formal Verification · Knowledge Graphs · Agent Harnesses",
  "LLM/VLM Evaluation · World Models · Data Provenance",
  "PID · Computational Neuroscience · Robotics · 3D",
];
const description =
  "Sepehr Mahmoudian is a Senior Research Scientist in Berlin working across formal methods and verification (Lean, SMT), computational neuroscience, and applied AI: domain-specific AI agents and custom harnesses, knowledge graphs, Graph RAG, LLM/VLM and world-model evaluation, Partial Information Decomposition, data provenance, model validation, robotics, and multimodal 3D perception. Primary languages: Rust and Python. Building on GitHub since 2014.";

function render(theme) {
  const dark = theme === "dark";
  const outerRim = dark ? "rgba(194,168,116,0.44)" : "rgba(13,24,38,0.88)";
  const outerGlow = dark ? "#07101b" : "#d8ccb4";
  const pct = (seconds) => `${Number(((seconds / 15) * 100).toFixed(4))}%`;

  // Graceful editorial cross-fade for the three focus lines (no typewriter clip or cursor)
  const focusAnimations = lines
    .map((_, index) => {
      const n = index + 1;
      const start = index * 5;
      return `
    .seq${n} { animation: seq${n} 15s ease-in-out infinite; }
    @keyframes seq${n} {
      0%, ${pct(start)} { opacity: 0; transform: translateY(3px); }
      ${pct(start + 0.55)}, ${pct(start + 4.35)} { opacity: 1; transform: translateY(0); }
      ${pct(start + 4.9)}, 100% { opacity: 0; transform: translateY(-2px); }
    }`;
    })
    .join("\n");

  const roles = lines
    .map(
      (line, index) =>
        `  <text x="40" y="114" class="role seq${index + 1}" opacity="${index === 0 ? 1 : 0}">${escapeXML(line)}</text>`
    )
    .join("\n");

  // Live calligraphy pen-drawing strokes (12s gentle cycle; base dashoffset=0
  // so static viewers and prefers-reduced-motion always see the complete drawn monogram).
  const allStrokes = [...SIGNATURE_STROKES, SIGNATURE_FLOURISH];
  const strokeTimings = [
    [2, 26],   // Stroke 1 (S)
    [25, 42],  // Stroke 2 (cross sweep)
    [41, 62],  // Stroke 3 (M)
    [61, 74],  // Stroke 4 (qalam flourish)
  ];

  const calligraphyCSS = allStrokes
    .map((st, idx) => {
      const [t0, t1] = strokeTimings[idx];
      const L = st.length;
      return `
    .sig-stroke-${idx + 1} {
      stroke-dasharray: ${L};
      stroke-dashoffset: 0;
      animation: drawSig${idx + 1} 12s cubic-bezier(0.38, 0.04, 0.28, 1) infinite;
    }
    @keyframes drawSig${idx + 1} {
      0%, ${t0}% { stroke-dashoffset: ${L}; opacity: 0.95; }
      ${t1}%, 89% { stroke-dashoffset: 0; opacity: 1; }
      96%, 100% { stroke-dashoffset: 0; opacity: 0; }
    }`;
    })
    .join("\n");

  const sigGroup = allStrokes
    .map(
      (st, idx) => `
      <path d="${st.d}" fill="none" stroke="#040a12" stroke-opacity="0.58" stroke-width="${(st.width + 1.6).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.2 1.8)" class="sig-stroke sig-stroke-${idx + 1}"/>
      <path d="${st.d}" fill="none" stroke="url(#inkGold)" stroke-width="${st.width}" stroke-linecap="round" stroke-linejoin="round" class="sig-stroke sig-stroke-${idx + 1}"/>
      <path d="${st.d}" fill="none" stroke="#fff8e8" stroke-opacity="0.45" stroke-width="${Math.max(0.75, st.width * 0.24).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-0.5 -0.5)" class="sig-stroke sig-stroke-${idx + 1}"/>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 176" width="860" height="176" role="img" aria-label="${escapeXML(description)}">
  <title>Sepehr Mahmoudian — Senior Research Scientist, Berlin</title>
  <desc>${escapeXML(description)}</desc>
  <defs>
    <linearGradient id="sapphireBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${CV.bannerDeep}"/>
      <stop offset="56%" stop-color="#132438"/>
      <stop offset="100%" stop-color="${CV.bannerMid}"/>
    </linearGradient>
    <radialGradient id="sapphireSheen" cx="18%" cy="14%" r="72%">
      <stop offset="0%" stop-color="#274764" stop-opacity="0.32"/>
      <stop offset="55%" stop-color="#162b42" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#0a131f" stop-opacity="0.28"/>
    </radialGradient>
    <linearGradient id="pocketBg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#08121e" stop-opacity="0.68"/>
      <stop offset="100%" stop-color="#0d1a2a" stop-opacity="0.50"/>
    </linearGradient>
    <linearGradient id="cartoucheBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#091320" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#122337" stop-opacity="0.48"/>
    </linearGradient>
    <linearGradient id="inkGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7ecd2"/>
      <stop offset="52%" stop-color="${CV.bannerChampagne}"/>
      <stop offset="100%" stop-color="${CV.bannerGold}"/>
    </linearGradient>
    <linearGradient id="brassSeamFade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${CV.bannerGold}" stop-opacity="0.72"/>
      <stop offset="68%" stop-color="${CV.bannerGold}" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="${CV.bannerGold}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="silkClip"><rect x="11" y="11" width="838" height="154" rx="8"/></clipPath>
    ${girihRosettePattern("heroGirih", 28, "girih-stroke", "girih-dot")}
    ${lotusFanPattern("heroLotus", "lotus-stroke", "lotus-dot")}
    ${crownGradientDefs("hero")}
  </defs>
  <style>
    .banner-base { fill: url(#sapphireBg); stroke: ${outerRim}; stroke-width: 1.15; }
    .banner-outer-glow { fill: none; stroke: ${outerGlow}; stroke-opacity: ${dark ? "0.6" : "0.55"}; stroke-width: 1; }
    .girih-stroke { stroke: ${CV.bannerChampagne}; stroke-opacity: 0.085; }
    .girih-dot { fill: ${CV.bannerChampagne}; fill-opacity: 0.10; }
    .lotus-stroke { stroke: ${CV.headerGold}; stroke-opacity: 0.11; }
    .lotus-dot { fill: ${CV.headerGold}; fill-opacity: 0.12; }
    .rail-channel { fill: none; stroke: #050b13; stroke-opacity: 0.48; stroke-width: 4.4; }
    .rail-brass-out { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.56; stroke-width: 0.85; }
    .rail-brass-in { fill: none; stroke: ${CV.bannerBronze}; stroke-opacity: 0.48; stroke-width: 0.72; }
    .stitch-shadow { fill: none; stroke: #03080e; stroke-opacity: 0.62; stroke-width: 1.05; stroke-linecap: round; stroke-dasharray: 4.2 3.8; }
    .stitch-gold { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.64; stroke-width: 0.82; stroke-linecap: round; stroke-dasharray: 4.2 3.8; }
    .stitch-glint { fill: none; stroke: ${CV.bannerChampagne}; stroke-opacity: 0.36; stroke-width: 0.35; stroke-linecap: round; stroke-dasharray: 2.6 5.4; stroke-dashoffset: -0.7; }
    .wordmark { font: 700 36px ${SANS}; fill: ${CV.bannerIvory}; letter-spacing: 0.5px; }
    .subtitle { font: 700 11.2px ${SANS}; fill: ${CV.bannerChampagne}; letter-spacing: 3.3px; }
    .role { font: 400 14.2px ${SANS}; fill: #e3eaf1; letter-spacing: 0.25px; }
    .meta { font: 600 10.6px ${SANS}; fill: ${CV.bannerPearl}; letter-spacing: 1.1px; }
    .meta-dot { fill: ${CV.bannerGold}; }
    .sig-caption { font: italic 500 10.5px ${SERIF}; fill: ${CV.bannerLabel}; letter-spacing: 0.6px; animation: sigCap 12s ease-in-out infinite; }
    .crown-light { display: none; }
    .crown-dark { display: inline; }
    @keyframes sigCap {
      0%, 66% { opacity: 0.22; }
      75%, 89% { opacity: 0.92; }
      96%, 100% { opacity: 0.22; }
    }
${focusAnimations}
${calligraphyCSS}
    @media (prefers-reduced-motion: reduce) {
      .seq1, .seq2, .seq3, .sig-stroke, .sig-caption { animation: none; }
      .sig-stroke { stroke-dashoffset: 0; opacity: 1; }
      .sig-caption { opacity: 0.85; }
    }
  </style>

  <!-- Midnight Prussian Sapphire leather chassis -->
  <rect x="0.5" y="0.5" width="859" height="175" rx="16" class="banner-outer-glow"/>
  <rect x="1.5" y="1.5" width="857" height="173" rx="15" class="banner-base"/>
  <rect x="1.5" y="1.5" width="857" height="173" rx="15" fill="url(#sapphireSheen)"/>
  <line x1="22" y1="2.4" x2="838" y2="2.4" stroke="#ffffff" stroke-opacity="0.14" stroke-width="0.8"/>

  <!-- Clipped 8-point Girih rosette woven-silk field + lotus-fan palmette guard bands -->
  <g clip-path="url(#silkClip)">
    <rect x="11" y="11" width="838" height="154" fill="url(#heroGirih)"/>
    <rect x="11" y="11" width="838" height="20" fill="url(#heroLotus)"/>
    <rect x="11" y="145" width="838" height="20" fill="url(#heroLotus)"/>
  </g>

  <!-- Double parallel satin-brass tooling rails & 22-SPI waxed-gold saddle stitching -->
  <rect x="7.5" y="7.5" width="845" height="161" rx="11" class="rail-channel"/>
  <rect x="5" y="5" width="850" height="166" rx="12.5" class="rail-brass-out"/>
  <rect x="10.2" y="10.2" width="839.6" height="155.6" rx="9" class="rail-brass-in"/>
  <rect x="7.8" y="8.1" width="845" height="161" rx="11" class="stitch-shadow"/>
  <rect x="7.5" y="7.5" width="845" height="161" rx="11" class="stitch-gold"/>
  <rect x="7.3" y="7.2" width="845" height="161" rx="11" class="stitch-glint"/>

  <!-- Signature 3-zone Art Deco metallic crowns -->
  ${crownMarkup({ x: 1.5, w: 857, y: 1.8, inset: 28, halfH: 1.25, idPrefix: "hero" })}
  ${crownMarkup({ x: 1.5, w: 857, y: 174.2, inset: 28, halfH: 1.05, idPrefix: "hero" })}

  <!-- Left architectural identity block (exact private_CV Page 1 optical hierarchy) -->
  <text x="40" y="54" class="wordmark">Sepehr Mahmoudian</text>
  <text x="40" y="74" class="subtitle">SENIOR RESEARCH SCIENTIST</text>

  <!-- Right-fading double-tooled & micro-stitched satin-brass seam -->
  <line x1="40" y1="86.5" x2="590" y2="86.5" stroke="url(#brassSeamFade)" stroke-width="0.9"/>
  <line x1="40" y1="90.0" x2="540" y2="90.0" stroke="url(#brassSeamFade)" stroke-width="0.7" stroke-dasharray="3.0 3.0" stroke-linecap="round"/>

  <!-- Graceful editorial specialty rotation -->
${roles}

  <!-- Recessed obsidian-sapphire double-brass-stitched credential pocket -->
  <rect x="34" y="131" width="596" height="27" rx="6" fill="url(#pocketBg)" stroke="${CV.bannerGold}" stroke-opacity="0.34" stroke-width="0.8"/>
  <rect x="36.8" y="133.8" width="590.4" height="21.4" rx="4.2" fill="none" stroke="${CV.bannerGold}" stroke-opacity="0.30" stroke-width="0.65" stroke-dasharray="2.8 2.8" stroke-linecap="round"/>
  <text x="46" y="148.5" class="meta">BERLIN, GERMANY<tspan class="meta-dot" dx="10">&#183;</tspan><tspan dx="10">HIGH AGENCY</tspan><tspan class="meta-dot" dx="10">&#183;</tspan><tspan dx="10">RESEARCH TO PRODUCTION</tspan><tspan class="meta-dot" dx="10">&#183;</tspan><tspan dx="10">SINCE 2014</tspan></text>

  <!-- Right calligraphy signature chamber (live stroke-by-stroke ink drawing) -->
  <g class="signature-chamber" aria-hidden="true">
    <rect x="656" y="22" width="174" height="134" rx="9" fill="url(#cartoucheBg)" stroke="${CV.bannerGold}" stroke-opacity="0.34" stroke-width="0.85"/>
    <rect x="660" y="26" width="166" height="126" rx="6.5" fill="none" stroke="${CV.bannerGold}" stroke-opacity="0.24" stroke-width="0.65" stroke-dasharray="2.6 2.8" stroke-linecap="round"/>
    <!-- Delicate corner bracket hairlines -->
    <path d="M666 36 V31 H671 M820 36 V31 H815 M666 142 V147 H671 M820 142 V147 H815" fill="none" stroke="${CV.bannerChampagne}" stroke-opacity="0.46" stroke-width="0.85" stroke-linecap="round"/>
    <g transform="translate(711 32) scale(0.64)">${sigGroup}
    </g>
    <text x="743" y="141" text-anchor="middle" class="sig-caption">Sepehr Mahmoudian</text>
  </g>
</svg>
`;
}

for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`../assets/hero-${theme}.svg`, import.meta.url), render(theme));
}
