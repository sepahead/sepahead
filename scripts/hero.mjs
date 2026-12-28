// Self-contained Haute-Maroquinerie Prussian Sapphire leather masthead with
// character-step typing, 8-point girih rosette silk damask, double satin-brass
// tooling rails, 22-SPI waxed-gold saddle stitching, and horological astrolabe
// emblem. Readable without animation and reduced-motion safe.
import { writeFileSync } from "node:fs";
import {
  CV,
  MONO,
  SANS,
  crownGradientDefs,
  crownMarkup,
  escapeXML,
  girihRosettePattern,
} from "./tokens.mjs";

const lines = [
  "Formal Verification · Knowledge Graphs · Agent Harnesses",
  "LLM/VLM Evaluation · World Models · Data Provenance",
  "PID · Computational Neuroscience · Robotics · 3D",
];
const description =
  "Sepehr Mahmoudian is a Senior Research Scientist in Berlin working across formal methods and verification (Lean, SMT), computational neuroscience, and applied AI: domain-specific AI agents and custom harnesses, knowledge graphs, Graph RAG, LLM/VLM and world-model evaluation, Partial Information Decomposition, data provenance, model validation, robotics, and multimodal 3D perception. Primary languages: Rust and Python. Building on GitHub since 2014.";
const advance = 11;

// Right-side horological astrolabe & Morning Star registration emblem, tucked
// cleanly in the open right chamber (cx=778, cy=86, well clear of max line end x=654).
function astrolabeEmblem(cx, cy) {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const r0 = i % 3 === 0 ? 33 : 37;
    const r1 = 44;
    return `<line x1="${(cx + r0 * Math.cos(a)).toFixed(1)}" y1="${(cy + r0 * Math.sin(a)).toFixed(1)}" x2="${(cx + r1 * Math.cos(a)).toFixed(1)}" y2="${(cy + r1 * Math.sin(a)).toFixed(1)}" stroke="${i % 3 === 0 ? CV.bannerChampagne : CV.bannerGold}" stroke-width="${i % 3 === 0 ? "1.1" : "0.7"}" stroke-opacity="${i % 3 === 0 ? "0.52" : "0.32"}" stroke-linecap="round"/>`;
  }).join("\n      ");

  const cardinals = [0, 90, 180, 270]
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const px = -dy;
      const py = dx;
      const r = 47;
      const pts = [
        `${(cx + dx * (r + 3.2)).toFixed(1)},${(cy + dy * (r + 3.2)).toFixed(1)}`,
        `${(cx + dx * r + px * 2.2).toFixed(1)},${(cy + dy * r + py * 2.2).toFixed(1)}`,
        `${(cx + dx * (r - 3.2)).toFixed(1)},${(cy + dy * (r - 3.2)).toFixed(1)}`,
        `${(cx + dx * r - px * 2.2).toFixed(1)},${(cy + dy * r - py * 2.2).toFixed(1)}`,
      ].join(" ");
      return `<polygon points="${pts}" fill="${CV.bannerChampagne}" fill-opacity="0.62" stroke="${CV.bannerBronze}" stroke-width="0.45"/>`;
    })
    .join("\n      ");

  // 8-point Morning Star spires centered inside the astrolabe chamber
  const starMain = `M${cx} ${cy - 22} L${cx + 2.8} ${cy - 2.8} L${cx + 22} ${cy} L${cx + 2.8} ${cy + 2.8} L${cx} ${cy + 22} L${cx - 2.8} ${cy + 2.8} L${cx - 22} ${cy} L${cx - 2.8} ${cy - 2.8} Z`;
  const starDiag = `M${(cx - 12.5).toFixed(1)} ${(cy - 12.5).toFixed(1)} L${cx + 1.8} ${cy - 1.8} L${(cx + 12.5).toFixed(1)} ${(cy + 12.5).toFixed(1)} L${cx - 1.8} ${cy + 1.8} Z M${(cx + 12.5).toFixed(1)} ${(cy - 12.5).toFixed(1)} L${cx + 1.8} ${cy + 1.8} L${(cx - 12.5).toFixed(1)} ${(cy + 12.5).toFixed(1)} L${cx - 1.8} ${cy - 1.8} Z`;

  return `<g class="astrolabe" opacity="0.72" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="50" fill="${CV.bannerDeep}" fill-opacity="0.34" stroke="${CV.bannerGold}" stroke-opacity="0.36" stroke-width="0.9"/>
      <circle cx="${cx}" cy="${cy}" r="45.5" fill="none" stroke="${CV.bannerBronze}" stroke-opacity="0.52" stroke-width="0.75"/>
      <circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="${CV.bannerGold}" stroke-opacity="0.48" stroke-width="2" stroke-dasharray="0.9 4.6"/>
      <circle cx="${cx}" cy="${cy}" r="31.5" fill="none" stroke="${CV.turquoise[0]}" stroke-opacity="0.34" stroke-width="0.95" stroke-dasharray="145 55" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="25" fill="none" stroke="${CV.bannerChampagne}" stroke-opacity="0.24" stroke-width="0.65" stroke-dasharray="2.5 3.5"/>
      ${ticks}
      ${cardinals}
      <path d="${starDiag}" fill="${CV.turquoise[0]}" fill-opacity="0.36"/>
      <path d="${starMain}" fill="${CV.bannerChampagne}" fill-opacity="0.58"/>
      <circle cx="${cx}" cy="${cy}" r="3.2" fill="${CV.bannerDeep}" stroke="${CV.bannerChampagne}" stroke-width="0.9" stroke-opacity="0.75"/>
      <circle cx="${cx}" cy="${cy}" r="1.2" fill="${CV.turquoise[0]}" fill-opacity="0.88"/>
    </g>`;
}

function render(theme) {
  const dark = theme === "dark";
  // Signature CV luxury identity: Midnight Prussian Sapphire stitched leather
  // masthead in BOTH themes (exact sibling to Page 1's sapphire leather banner
  // on warm parchment), tuned with crisp edge elevation for each page ground.
  const outerRim = dark ? "rgba(194,168,116,0.44)" : "rgba(13,24,38,0.88)";
  const outerGlow = dark ? "#07101b" : "#d8ccb4";
  const pct = (seconds) => `${Number(((seconds / 15) * 100).toFixed(4))}%`;

  const animations = lines
    .map((line, index) => {
      const n = index + 1;
      const start = index * 5;
      const width = line.length * advance;
      return `
    .seq${n} { animation: seq${n} 15s linear infinite; }
    .type${n} { animation: type${n} 15s steps(${line.length}, end) infinite; }
    .cur${n} { animation: cursor${n} 15s steps(${line.length}, end) infinite, blink 1s steps(1) infinite; }
    @keyframes seq${n} {
      0%, ${pct(start)} { opacity: 0; }
      ${pct(start + 0.01)}, ${pct(start + 4.6)} { opacity: 1; }
      ${pct(start + 4.9)}, 100% { opacity: 0; }
    }
    @keyframes type${n} {
      0%, ${pct(start)} { width: 0; }
      ${pct(start + 1.8)}, ${pct(start + 4.9)} { width: ${width}px; }
      ${pct(start + 4.99)}, 100% { width: 0; }
    }
    @keyframes cursor${n} {
      0%, ${pct(start)} { visibility: hidden; transform: translateX(-${width}px); }
      ${pct(start + 0.01)} { visibility: visible; transform: translateX(-${width}px); }
      ${pct(start + 1.8)}, ${pct(start + 4.6)} { visibility: visible; transform: translateX(0); }
      ${pct(start + 4.9)}, 100% { visibility: hidden; transform: translateX(0); }
    }`;
    })
    .join("\n");

  const clips = lines
    .map(
      (line, index) =>
        `    <clipPath id="typing-${index + 1}" clipPathUnits="userSpaceOnUse"><rect x="40" y="96" width="${line.length * advance}" height="36" class="type-window type${index + 1}"/></clipPath>`
    )
    .join("\n");

  const roles = lines
    .map((line, index) => {
      const n = index + 1;
      const width = line.length * advance;
      return `  <text x="40" y="122" textLength="${width}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typing-${n})" class="role seq${n}" opacity="${index === 0 ? 1 : 0}">${escapeXML(line)}</text>
  <rect x="${40 + width}" y="106" width="9" height="20" rx="1" visibility="hidden" class="role-cur cur${n}"/>`;
    })
    .join("\n");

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
      <stop offset="0%" stop-color="#09131f" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#0d1a2a" stop-opacity="0.46"/>
    </linearGradient>
    <clipPath id="silkClip"><rect x="11" y="11" width="838" height="154" rx="8"/></clipPath>
    ${girihRosettePattern("heroGirih", 28, "girih-stroke", "girih-dot")}
    ${crownGradientDefs("hero")}
${clips}
    <clipPath id="underline"><rect x="40" y="83.8" width="540" height="2.4" rx="1.2"/></clipPath>
    <linearGradient id="sweep"><stop offset="0" stop-color="${CV.bannerChampagne}" stop-opacity="0"/><stop offset=".5" stop-color="${CV.bannerChampagne}"/><stop offset="1" stop-color="${CV.bannerChampagne}" stop-opacity="0"/></linearGradient>
    <linearGradient id="brassRule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${CV.bannerGold}" stop-opacity="0.88"/>
      <stop offset="55%" stop-color="${CV.turquoise[0]}" stop-opacity="0.68"/>
      <stop offset="88%" stop-color="${CV.bannerChampagne}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${CV.bannerChampagne}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <style>
    .banner-base { fill: url(#sapphireBg); stroke: ${outerRim}; stroke-width: 1.15; }
    .banner-outer-glow { fill: none; stroke: ${outerGlow}; stroke-opacity: ${dark ? "0.6" : "0.55"}; stroke-width: 1; }
    .girih-stroke { stroke: ${CV.bannerChampagne}; stroke-opacity: 0.095; }
    .girih-dot { fill: ${CV.bannerChampagne}; fill-opacity: 0.11; }
    .rail-channel { fill: none; stroke: #050b13; stroke-opacity: 0.48; stroke-width: 4.4; }
    .rail-brass-out { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.56; stroke-width: 0.85; }
    .rail-brass-in { fill: none; stroke: ${CV.bannerBronze}; stroke-opacity: 0.48; stroke-width: 0.72; }
    .stitch-shadow { fill: none; stroke: #03080e; stroke-opacity: 0.62; stroke-width: 1.05; stroke-linecap: round; stroke-dasharray: 4.2 3.8; }
    .stitch-gold { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.64; stroke-width: 0.82; stroke-linecap: round; stroke-dasharray: 4.2 3.8; }
    .stitch-glint { fill: none; stroke: ${CV.bannerChampagne}; stroke-opacity: 0.36; stroke-width: 0.35; stroke-linecap: round; stroke-dasharray: 2.6 5.4; stroke-dashoffset: -0.7; }
    .eyebrow { font: 700 10px ${SANS}; fill: ${CV.bannerLabel}; letter-spacing: 2.6px; }
    .eyebrow-sep { fill: ${CV.headerGold}; }
    .wordmark { font: 700 37px ${SANS}; fill: ${CV.bannerIvory}; letter-spacing: 0.4px; }
    .role { font: 500 18px ${MONO}; fill: ${CV.bannerChampagne}; }
    .meta { font: 500 12px ${MONO}; fill: ${CV.bannerPearl}; letter-spacing: 0.3px; }
    .role-cur { visibility: hidden; fill: ${CV.headerGold}; }
    .crown-light { display: none; }
    .crown-dark { display: inline; }
    .sweep { transform: translateX(0); animation: sweep 3.6s linear infinite; }
    @keyframes sweep { from { transform: translateX(-110px); } to { transform: translateX(650px); } }
    @keyframes blink { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }
${animations}
    @media (prefers-reduced-motion: reduce) {
      .seq1, .seq2, .seq3, .cur1, .cur2, .cur3 { animation: none; }
      .type-window, .sweep { animation: none; }
      .cur1, .cur2, .cur3, .sweep { visibility: hidden; }
    }
  </style>

  <!-- Midnight Prussian Sapphire leather chassis -->
  <rect x="0.5" y="0.5" width="859" height="175" rx="16" class="banner-outer-glow"/>
  <rect x="1.5" y="1.5" width="857" height="173" rx="15" class="banner-base"/>
  <rect x="1.5" y="1.5" width="857" height="173" rx="15" fill="url(#sapphireSheen)"/>
  <line x1="22" y1="2.4" x2="838" y2="2.4" stroke="#ffffff" stroke-opacity="0.14" stroke-width="0.8"/>

  <!-- Clipped 8-point Girih rosette woven-silk field + subtle spandrel fan arcs -->
  <g clip-path="url(#silkClip)">
    <rect x="11" y="11" width="838" height="154" fill="url(#heroGirih)"/>
    <path d="M580 165 Q685 128 848 92 M615 165 Q710 138 848 118 M650 165 Q745 148 848 140" fill="none" stroke="${CV.bannerChampagne}" stroke-opacity="0.10" stroke-width="0.85"/>
    <path d="M580 11 Q685 42 848 68" fill="none" stroke="${CV.turquoise[0]}" stroke-opacity="0.10" stroke-width="0.85"/>
  </g>

  <!-- Double parallel satin-brass tooling rails & 22-SPI waxed-gold saddle stitching -->
  <rect x="7.5" y="7.5" width="845" height="161" rx="11" class="rail-channel"/>
  <rect x="5" y="5" width="850" height="166" rx="12.5" class="rail-brass-out"/>
  <rect x="10.2" y="10.2" width="839.6" height="155.6" rx="9" class="rail-brass-in"/>
  <rect x="7.8" y="8.1" width="845" height="161" rx="11" class="stitch-shadow"/>
  <rect x="7.5" y="7.5" width="845" height="161" rx="11" class="stitch-gold"/>
  <rect x="7.3" y="7.2" width="845" height="161" rx="11" class="stitch-glint"/>

  <!-- Signature 3-zone Art Deco metallic crowns (Antique Bronze / Turquoise / Champagne) -->
  ${crownMarkup({ x: 1.5, w: 857, y: 1.8, inset: 28, halfH: 1.25, idPrefix: "hero" })}
  ${crownMarkup({ x: 1.5, w: 857, y: 174.2, inset: 28, halfH: 1.05, idPrefix: "hero" })}

  <!-- Right-chamber horological astrolabe & Morning Star emblem -->
  ${astrolabeEmblem(776, 86)}

  <!-- Identity block -->
  <text x="40" y="31" class="eyebrow">SENIOR RESEARCH SCIENTIST &#160;<tspan class="eyebrow-sep">&#183;</tspan>&#160; BERLIN &#160;<tspan class="eyebrow-sep">&#183;</tspan>&#160; GITHUB SINCE 2014</text>
  <text x="40" y="71" class="wordmark" textLength="492" lengthAdjust="spacingAndGlyphs">Sepehr Mahmoudian</text>

  <!-- Double-tooled satin-brass & turquoise rule + animated champagne sweep -->
  <line x1="40" y1="85" x2="580" y2="85" stroke="url(#brassRule)" stroke-width="1.6"/>
  <line x1="40" y1="88.5" x2="510" y2="88.5" stroke="${CV.bannerGold}" stroke-opacity="0.34" stroke-width="0.7" stroke-dasharray="3.2 3.2"/>
  <g clip-path="url(#underline)"><rect x="0" y="83.8" width="120" height="2.4" fill="url(#sweep)" class="sweep"/></g>

  <!-- Animated capability ticker (exact x=40, advance=11 coordinates preserved) -->
${roles}

  <!-- Recessed obsidian-sapphire credential pocket -->
  <rect x="30" y="138" width="656" height="25" rx="6" fill="url(#pocketBg)" stroke="${CV.bannerGold}" stroke-opacity="0.28" stroke-width="0.75"/>
  <rect x="32.5" y="140.5" width="651" height="20" rx="4.5" fill="none" stroke="${CV.bannerGold}" stroke-opacity="0.22" stroke-width="0.55" stroke-dasharray="2.8 2.8"/>
  <text x="40" y="155" class="meta">High Energy  ·  High Agency  ·  Takes Initiative  ·  Consistent</text>
</svg>
`;
}

for (const theme of ["light", "dark"]) {
  writeFileSync(new URL(`../assets/hero-${theme}.svg`, import.meta.url), render(theme));
}
