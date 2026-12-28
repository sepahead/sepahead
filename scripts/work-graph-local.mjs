// Focused ownership view — Haute-Maroquinerie stitched-leather architectural
// schema harmonized with private_CV (Prussian Sapphire dark / Warm Alabaster
// Parchment light, brushed satin brass & Persian turquoise channels).
import { LOCAL_NCP } from "./ecosystem.mjs";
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

export function localOwnershipSvg() {
  const fCss = folioCSS("loc");
  const text = (x, y, value, css = "body", anchor = "start") =>
    `<text x="${x}" y="${y}" class="${css}" text-anchor="${anchor}">${escapeXML(value)}</text>`;
  const owners = LOCAL_NCP.roles
    .map((owner, index) => {
      const x = 26 + index * 242;
      const center = x + 108;
      return `<g data-owner="${owner.id}">
      <path d="M ${center - 9} 164 V 332" class="request"/>
      <path d="M ${center + 9} 339 V 173" class="result"/>
      <polygon points="${center - 15},328 ${center - 3},328 ${center - 9},339" class="request-head"/>
      <polygon points="${center + 3},177 ${center + 15},177 ${center + 9},166" class="result-head"/>
      <rect x="${x}" y="344" width="218" height="150" rx="12" class="owner"/>
      <rect x="${x + 4}" y="348" width="210" height="142" rx="9" class="box-stitch"/>
      ${text(x + 16, 377, owner.name, "name")}
      ${text(x + 16, 403, owner.role, "role")}
      ${owner.lines.map((line, row) => text(x + 16, 433 + row * 23, line)).join("\n")}
    </g>`;
    })
    .join("\n");
  const description = [
    LOCAL_NCP.summary,
    LOCAL_NCP.transport,
    LOCAL_NCP.monitor,
    LOCAL_NCP.boundary,
    LOCAL_NCP.availability,
    LOCAL_NCP.status,
  ].join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 690" width="1000" height="690" role="img" aria-labelledby="local-title local-desc">
  <title id="local-title">${escapeXML(LOCAL_NCP.title)}</title>
  <desc id="local-desc">${escapeXML(description)}</desc>
  <defs>
    ${folioGradientDefs("loc")}
    ${minaKhaniPattern("locMina", "silk-stroke", "silk-dot")}
  </defs>
  <style>
    :root { color-scheme: light dark; }
    ${fCss.dark}
    .reg-diamond { fill: ${CV.bannerChampagne}; }
    .coordinator { fill: #132438; stroke: ${CV.bannerGold}; stroke-opacity: 0.56; stroke-width: 1.1; }
    .owner { fill: #102033; stroke: ${CV.bannerGold}; stroke-opacity: 0.42; stroke-width: 1; }
    .contract { fill: #281e0c; stroke: ${CV.headerGold}; stroke-opacity: 0.82; stroke-width: 1.25; }
    .boundary { fill: #0e2226; stroke: ${CV.turquoise[0]}; stroke-opacity: 0.52; stroke-width: 1.1; }
    .box-stitch { fill: none; stroke: ${CV.bannerGold}; stroke-opacity: 0.24; stroke-width: 0.7; stroke-dasharray: 3 3; stroke-linecap: round; }
    text { font-family: ${MONO}; }
    .caption { font-family: ${SANS}; font-weight: 700; fill: ${CV.bannerLabel}; font-size: 12.5px; letter-spacing: 2px; }
    .heading { font-family: ${SANS}; fill: ${CV.bannerIvory}; font-size: 24px; font-weight: 700; }
    .name { font-family: ${SANS}; fill: ${CV.bannerIvory}; font-size: 22px; font-weight: 700; }
    .body { fill: #c2ceda; font-size: 13.5px; }
    .role { fill: ${CV.turquoise[0]}; font-size: 16px; font-weight: 600; }
    .contract-title { font-family: ${SANS}; fill: ${CV.bannerChampagne}; font-size: 21px; font-weight: 700; }
    .contract-body { fill: #e3cc99; font-size: 14.5px; }
    .request, .result { fill: none; stroke-width: 2.5px; }
    .request { stroke: #e8b84b; } .request-head { fill: #e8b84b; }
    .result { stroke: ${CV.turquoise[0]}; } .result-head { fill: ${CV.turquoise[0]}; }
    @media (prefers-color-scheme: light) {
      ${fCss.light}
      .reg-diamond { fill: ${CV.bronze[1]}; }
      .coordinator { fill: #f1ece0; stroke: #8d764c; stroke-opacity: 0.7; }
      .owner { fill: #fbf9f3; stroke: #a89674; stroke-opacity: 0.78; }
      .contract { fill: #f6eedb; stroke: #965c18; stroke-opacity: 0.85; }
      .boundary { fill: #edf5f4; stroke: #1f6968; stroke-opacity: 0.65; }
      .box-stitch { stroke: #9c7e47; stroke-opacity: 0.34; }
      .caption { fill: ${CV.bronze[1]}; }
      .heading, .name { fill: ${CV.prussianInk}; }
      .body { fill: #3b4c5e; }
      .role { fill: ${CV.turquoise[1]}; }
      .contract-title { fill: #8a500b; }
      .contract-body { fill: #6e4512; }
      .request { stroke: #965c18; } .request-head { fill: #965c18; }
      .result { stroke: #195554; } .result-head { fill: #195554; }
    }
    @media (prefers-reduced-motion: reduce) { animate { display: none; } }
  </style>
  ${folioFrameMarkup({ x: 0.5, y: 0.5, w: 999, h: 689, rx: 18, welt: 6, idPrefix: "loc", patternId: "locMina", crownInset: 36, crownHalfH: 1.2 })}
  ${regDiamond(34, 34, 4)}
  ${text(46, 39, "LOCAL V1 REFERENCE // FOUR OWNERS", "caption")}
  ${text(968, 39, "PRIVATE PIPES // EXACT OUTCOMES", "caption", "end")}
  <rect x="26" y="64" width="948" height="98" rx="12" class="coordinator"/>
  <rect x="30" y="68" width="940" height="90" rx="9" class="box-stitch"/>
  ${text(48, 102, "Engram experiment coordinator", "heading")}
  ${text(48, 136, "Freeze the plan. Order one step. Retain outcomes. Close evidence.")}
  ${owners}
  <rect x="26" y="219" width="948" height="73" rx="10" class="contract"/>
  <rect x="30" y="223" width="940" height="65" rx="7.5" class="box-stitch"/>
  ${text(500, 250, "NCP is the contract on each separate channel.", "contract-title", "middle")}
  ${text(500, 279, "Request / exact result / digest-bound acknowledgement", "contract-body", "middle")}
  ${text(500, 518, "Results return records. Capture and monitoring never send commands.", "body", "middle")}
  <rect x="26" y="540" width="948" height="122" rx="12" class="boundary"/>
  <rect x="30" y="544" width="940" height="114" rx="9" class="box-stitch"/>
  ${text(48, 569, "Galadriel compares sensor modalities and reports insufficient evidence.")}
  ${text(48, 596, "Haldir publishes the commands it authorizes through its own NCP interface.")}
  ${text(48, 623, "This composition runs in local simulation.")}
  ${text(48, 649, "Each program keeps its own process and state.")}
</svg>
`;
}
