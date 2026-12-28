#!/usr/bin/env node
// Keep every machine- and human-readable Selected Work surface in lockstep.
//
//   node scripts/sync-selected-work.mjs --write
//   node scripts/sync-selected-work.mjs --check
//
// The visual card copy remains in PROJECTS.desc. The longer PROJECTS.summary
// is rendered verbatim into visible HTML, JSON-LD and llms.txt so crawlers are
// never shown a claim that people cannot see. Zero dependencies; deterministic.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS, REPOS, SOCIALS } from "./data.mjs";
import { EDGE_TYPES, HALDIR_NCP, LOCAL_NCP } from "./ecosystem.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const SITE_URL = "https://sepahead.github.io/sepahead/";
const PERSON_ID = `${SITE_URL}#person`;
const WEBSITE_ID = `${SITE_URL}#website`;
const PROFILE_ID = `${SITE_URL}#profilepage`;
const WORK_ID = `${SITE_URL}#selected-work`;
const AVATAR_URL = "https://github.com/sepahead.png";
const CV_URL = `${SITE_URL}cv/`;
const MURAL_URL = `${SITE_URL}mural/`;
const MURAL_ATLAS_URL = `${MURAL_URL}atlas/`;
const CV_EN_URL = `${CV_URL}001_Sepehr_Mahmoudian_CV_EN.pdf`;
const CV_DE_URL = `${CV_URL}001_Sepehr_Mahmoudian_CV_DE.pdf`;
const PROFESSIONAL_TITLE = "Senior Research Scientist";
const PROFILE_DESCRIPTION = "High-agency, fast-moving Senior Research Scientist in Berlin delivering production-grade agentic AI and reliable systems engineering across formal verification (Lean, SMT/Z3/cvc5), computational neuroscience, and applied AI: domain-specific AI agents and custom harnesses, knowledge graphs, Graph RAG, workflow automation, LLM/VLM/VLA and world-model evaluation, synthetic 3D data pipelines, embodied agents, multimodal 3D perception, and open-source software contributions including peer-reviewed NESTML and NEST plus oMLX (v0.8.9).";
const DATE_CREATED = "2026-06-21";
const MODES = new Set(["--write", "--check"]);
const mode = process.argv[2];

if (!MODES.has(mode) || process.argv.length !== 3) {
  console.error("usage: node scripts/sync-selected-work.mjs --write|--check");
  process.exit(2);
}

const allowedSchemaTypes = new Set(["SoftwareSourceCode", "Dataset", "CreativeWork"]);
const allowedLicenses = new Set(["MIT", "Apache-2.0"]);
const allowedSchemaRelations = new Set(["sameAs", "isBasedOn"]);
const plainTextFields = ["name", "slug", "headline", "desc", "summary", "status"];
const seenSlugs = new Set();
const seenRepos = new Set();

for (const [index, project] of PROJECTS.entries()) {
  for (const field of plainTextFields) {
    if (typeof project[field] !== "string" || !project[field].trim()) {
      throw new Error(`PROJECTS[${index}].${field} must be non-empty text`);
    }
    if (/[<>\r\n]/.test(project[field])) {
      throw new Error(`PROJECTS[${index}].${field} must be plain single-line text`);
    }
  }
  if (project.alternateName && /[<>\r\n]/.test(project.alternateName)) {
    throw new Error(`PROJECTS[${index}].alternateName must be plain single-line text`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
    throw new Error(`invalid project slug: ${project.slug}`);
  }
  if (seenSlugs.has(project.slug)) throw new Error(`duplicate project slug: ${project.slug}`);
  seenSlugs.add(project.slug);
  if (!/^sepahead\/[A-Za-z0-9._-]+$/.test(project.repo)) {
    throw new Error(`invalid public repository: ${project.repo}`);
  }
  if (seenRepos.has(project.repo.toLowerCase())) throw new Error(`duplicate repository: ${project.repo}`);
  seenRepos.add(project.repo.toLowerCase());
  if (project.private) throw new Error(`${project.name} is public and must not carry a private flag`);
  if (!allowedSchemaTypes.has(project.schemaType)) {
    throw new Error(`unsupported schema type for ${project.name}: ${project.schemaType}`);
  }
  if (!Array.isArray(project.stack) || project.stack.length === 0) {
    throw new Error(`${project.name}.stack must be a non-empty array`);
  }
  if (!Array.isArray(project.languages) || !Array.isArray(project.licenses)) {
    throw new Error(`${project.name} languages/licenses must be arrays`);
  }
  for (const license of project.licenses) {
    if (!allowedLicenses.has(license)) throw new Error(`unsupported SPDX id for ${project.name}: ${license}`);
  }
  for (const link of project.externalLinks || []) {
    if (!link.label || !link.kind || !/^https:\/\//.test(link.url)) {
      throw new Error(`invalid external link for ${project.name}`);
    }
    if (link.kind === "doi" && !/^10\.\d{4,9}\/.+/.test(link.identifier || "")) {
      throw new Error(`invalid DOI identifier for ${project.name}`);
    }
    if (link.schemaRelation && !allowedSchemaRelations.has(link.schemaRelation)) {
      throw new Error(`invalid schema relation for ${project.name}: ${link.schemaRelation}`);
    }
  }
}

const html = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
})[char]);

const repoUrl = (project) => `https://github.com/${project.repo}`;
const markerStart = (key) => `<!-- BEGIN GENERATED:${key} -->`;
const markerEnd = (key) => `<!-- END GENERATED:${key} -->`;

function region(key, content) {
  return `${markerStart(key)}\n${content}\n${markerEnd(key)}`;
}

function replaceRegion(source, key, content, relativePath) {
  const start = markerStart(key);
  const end = markerEnd(key);
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end);
  if (startIndex < 0 || endIndex < 0 || endIndex < startIndex) {
    throw new Error(`${relativePath}: missing or reversed ${key} markers`);
  }
  if (source.indexOf(start, startIndex + start.length) >= 0 || source.indexOf(end, endIndex + end.length) >= 0) {
    throw new Error(`${relativePath}: duplicate ${key} markers`);
  }
  return source.slice(0, startIndex) + region(key, content) + source.slice(endIndex + end.length);
}

function renderReadmeCards() {
  const flagship = PROJECTS.filter((project) => project.featured && !project.dataset);
  const datasets = PROJECTS.filter((project) => project.featured && project.dataset);
  const supporting = PROJECTS.filter((project) => !project.featured);

  const cardCell = (project, width, height) => {
    const imageBase = `https://raw.githubusercontent.com/sepahead/sepahead/main/assets/work-card-${project.slug}`;
    const title = project.alternateName
      ? `${project.name} — ${project.alternateName}: ${project.headline}`
      : `${project.name} — ${project.headline}`;
    const languageNote = project.languages.length ? ` Languages: ${project.languages.join(", ")}.` : "";
    const alt = `${project.name}: ${project.summary}${languageNote}`;
    return `    <td><a href="${repoUrl(project)}" title="${html(title)}"><picture><source media="(prefers-color-scheme: dark)" srcset="${imageBase}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${imageBase}-light.svg"><img src="${imageBase}-light.svg" width="${width}" height="${height}" decoding="async" alt="${html(alt)}" loading="lazy"></picture></a></td>`;
  };

  const flagshipCells = flagship.map((project) => cardCell(project, 400, 152));
  const flagshipRows = [];
  for (let index = 0; index < flagshipCells.length; index += 2) {
    flagshipRows.push(`  <tr>\n${flagshipCells.slice(index, index + 2).join("\n")}\n  </tr>`);
  }
  const flagshipTable = `<table align="center" cellspacing="20" cellpadding="0" border="0">\n${flagshipRows.join("\n")}\n</table>`;

  let datasetsBlock = "";
  if (datasets.length) {
    const imageBase = "https://raw.githubusercontent.com/sepahead/sepahead/main/assets/work-card-atlas-datasets";
    const alt = datasets.map((project) => `${project.name}: ${project.summary}`).join(" ");
    datasetsBlock =
      `\n\n<p align="center">\n` +
      `<a href="https://github.com/sepahead/cobot-atlas" title="cobot-atlas &amp; relief-atlas — Synthetic 3D data generation pipelines &amp; datasets"><picture><source media="(prefers-color-scheme: dark)" srcset="${imageBase}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${imageBase}-light.svg"><img src="${imageBase}-light.svg" width="820" height="132" decoding="async" alt="${html(alt)}" loading="lazy"></picture></a>\n` +
      `<br/>\n` +
      `<sub>&#8599;&nbsp;&nbsp;<a href="https://github.com/sepahead/cobot-atlas">cobot-atlas (GitHub)</a>&nbsp;&middot;&nbsp;<a href="https://huggingface.co/datasets/torusprime/cobot-atlas">cobot-atlas (Hugging Face)</a>&nbsp;&middot;&nbsp;<a href="https://github.com/sepahead/relief-atlas">relief-atlas (GitHub)</a>&nbsp;&middot;&nbsp;<a href="https://doi.org/10.57967/hf/9199">HF DOI</a>&nbsp;&middot;&nbsp;<a href="https://doi.org/10.5281/zenodo.25641695">Zenodo DOI</a></sub>\n` +
      `</p>`;
  }

  if (!supporting.length) return `${flagshipTable}${datasetsBlock}`;

  const supportingRows = supporting.map(
    (project) => `  <tr>\n${cardCell(project, 820, 52)}\n  </tr>`
  );
  const supportingBlock =
    `<p align="center"><sub><strong>SUPPORTING TOOLS &amp; MODULES</strong></sub></p>\n` +
    `<table align="center" cellspacing="6" cellpadding="0" border="0">\n${supportingRows.join("\n")}\n</table>`;

  return `${flagshipTable}${datasetsBlock}\n\n${supportingBlock}`;
}

function renderVisibleWork() {
  const flagship = PROJECTS.filter((project) => project.featured && !project.dataset);
  const datasets = PROJECTS.filter((project) => project.featured && project.dataset);
  const supporting = PROJECTS.filter((project) => !project.featured);

  const flagshipCards = flagship.map((project) => {
    const links = (project.externalLinks || [])
      .map((link) => `<a class="ext-link" href="${html(link.url)}" target="_blank" rel="noopener noreferrer">${html(link.label)}</a>`)
      .join("");
    const chips = project.stack
      .map((item) => `<span class="plinth-item">${html(item)}</span>`)
      .join('<span class="plinth-sep" aria-hidden="true">◆</span>');
    const badge = project.phase
      ? "Research prototype"
      : "Core system";
    const repoShort = (project.repo || `sepahead/${project.name}`).replace(/^sepahead\//, "");
    return `    <article class="work-card proj" id="work-${project.slug}" style="--card-accent-d:${project.accent};--card-accent-l:${project.light}">
      <div class="work-body">
        <div class="work-gallery">
          <div class="work-medallion"><img src="icons/${html(project.slug)}.png" width="54" height="54" alt="" loading="lazy" decoding="async"></div>
          <a class="work-gh-cta" href="${repoUrl(project)}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <span class="work-slug"><span>sepahead/</span><b>${html(repoShort)}</b></span>
        </div>
        <div class="work-main">
          <div class="work-card-head">
            <a class="work-title" href="${repoUrl(project)}" target="_blank" rel="noopener noreferrer"><b>${html(project.name)}</b></a>
            <span class="work-badge">${html(badge)}</span>
          </div>
          <div class="work-headline">${html(project.headline)}</div>
          <p class="work-summary"><span>${html(project.summary)}</span></p>
        </div>
      </div>
      <div class="work-foot">
        <div class="plinth-row">${chips}</div>${links ? `\n        <div class="ext-row">${links}</div>` : ""}
      </div>
    </article>`;
  });

  if (datasets.length) {
    const combinedChips = ["Synthetic Data", "Data Pipelines", "3D Meshes & Splats", "Embodied Agents / VLA", "Robotics"]
      .map((item) => `<span class="plinth-item">${html(item)}</span>`)
      .join('<span class="plinth-sep" aria-hidden="true">◆</span>');
    const datasetLinks = [
      `<a class="ext-link" href="https://github.com/sepahead/cobot-atlas" target="_blank" rel="noopener noreferrer">cobot-atlas GitHub</a>`,
      `<a class="ext-link" href="https://huggingface.co/datasets/torusprime/cobot-atlas" target="_blank" rel="noopener noreferrer">Hugging Face dataset</a>`,
      `<a class="ext-link" href="https://github.com/sepahead/relief-atlas" target="_blank" rel="noopener noreferrer">relief-atlas GitHub</a>`,
      `<a class="ext-link" href="https://doi.org/10.57967/hf/9199" target="_blank" rel="noopener noreferrer">HF DOI</a>`,
      `<a class="ext-link" href="https://doi.org/10.5281/zenodo.25641695" target="_blank" rel="noopener noreferrer">Zenodo DOI</a>`,
    ].join("");
    const summaryParagraphs = datasets
      .map((project) => `<span id="work-${project.slug}">${html(project.summary)}</span>`)
      .join(" ");
    flagshipCards.push(`    <article class="work-card work-card-wide proj" id="work-atlas-datasets" style="--card-accent-d:#c99be8;--card-accent-l:#683666">
      <div class="work-body work-body-wide">
        <div class="work-gallery work-gallery-wide">
          <div class="work-medallion-pair">
            <div class="work-medallion work-medallion-sm"><img src="icons/cobot-atlas.png" width="44" height="44" alt="" loading="lazy" decoding="async"></div>
            <div class="work-medallion work-medallion-sm"><img src="icons/relief-atlas.png" width="44" height="44" alt="" loading="lazy" decoding="async"></div>
          </div>
        </div>
        <div class="work-main">
          <div class="work-card-head">
            <div class="work-title-group">
              <a class="work-title" href="https://github.com/sepahead/cobot-atlas" target="_blank" rel="noopener noreferrer"><b>cobot-atlas</b></a>
              <span class="dot" aria-hidden="true">·</span>
              <a class="work-title" href="https://github.com/sepahead/relief-atlas" target="_blank" rel="noopener noreferrer"><b>relief-atlas</b></a>
            </div>
            <span class="work-badge">Synthetic 3D pipelines &amp; datasets</span>
          </div>
          <div class="work-headline">Synthetic 3D data generation pipelines &amp; datasets (robotics &amp; disaster relief)</div>
          <p class="work-summary">${summaryParagraphs}</p>
        </div>
      </div>
      <div class="work-foot">
        <div class="plinth-row">${combinedChips}</div>
        <div class="ext-row">${datasetLinks}</div>
      </div>
    </article>`);
  }

  const supportingRows = supporting.map((project) => {
    const langs = project.languages.length
      ? `<span class="tool-lang">${html(project.languages.join(" · "))}</span>`
      : "";
    return `    <li class="tool-row proj" id="work-${project.slug}" style="--card-accent-d:${project.accent};--card-accent-l:${project.light}">
      <div class="tool-icon"><img src="icons/${html(project.slug)}.png" width="26" height="26" alt="" loading="lazy" decoding="async"></div>
      <div class="tool-body">
        <div class="tool-head">
          <a class="tool-name" href="${repoUrl(project)}" target="_blank" rel="noopener noreferrer"><b>${html(project.name)}</b></a>
          ${langs}
        </div>
        <p class="tool-summary"><span>${html(project.summary)}</span></p>
      </div>
    </li>`;
  });

  return `<h3 class="subhead">Featured projects &amp; datasets</h3>
  <div class="work-grid" role="list" aria-label="Featured projects and datasets">
${flagshipCards.join("\n")}
  </div>
  <h3 class="subhead">Supporting tools &amp; modules</h3>
  <ul class="tool-list" aria-label="Supporting tools and modules">
${supportingRows.join("\n")}
  </ul>`;
}

function renderEcosystem(isHtml = false) {
  const extAttrs = isHtml ? ' target="_blank" rel="noopener noreferrer"' : "";
  const figure = (stem, height, alt) => {
    const base = `https://raw.githubusercontent.com/sepahead/sepahead/main/assets/${stem}`;
    const viewer = `${SITE_URL}diagrams/${stem === "work-graph-local" ? "?view=local" : ""}`;
    return `<p class="ecosystem-figure" align="center"><a href="${viewer}"${extAttrs} title="Open the diagram viewer with zoom controls"><picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="${base}-still-dark.svg"><source media="(prefers-reduced-motion: reduce)" srcset="${base}-still-light.svg"><source media="(prefers-color-scheme: dark)" srcset="${base}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${base}-light.svg"><img src="${base}-light.svg" width="820" height="${height}" decoding="async" loading="lazy" alt="${html(alt)}"></picture></a></p>
<p><a href="${viewer}"${extAttrs}><strong>Open diagram · zoom and explore</strong></a> · Original SVG: <a href="${base}-light.svg"${extAttrs}>light</a> · <a href="${base}-dark.svg"${extAttrs}>dark</a></p>`;
  };
  return `<h3>How the work relates</h3>
<p>${html(LOCAL_NCP.research)}</p>
${figure("work-graph", 977, `NCP connects Engram, CREBAIN, Prisoma, and Galadriel through local interfaces. Haldir keeps a separate authorization interface into NCP. A long dashed line with a filled arrowhead carries CREBAIN sensor data to Prisoma. Dashed lines with open arrowheads point to libraries: Galadriel and Prisoma use pid-rs, and Engram uses Cortexel. Grey lines mark candidate inputs to CREBAIN without an adapter: the cobot-atlas and relief-atlas datasets and the Melkor and Manwe tools.`)}
<p><strong>Read the connections:</strong> ${html(LOCAL_NCP.reading)}</p>
<ul>
${Object.values(EDGE_TYPES).map(({ label, pattern }) => `<li><strong>${html(label)}</strong>: ${html(pattern)}.</li>`).join("\n")}
</ul>
<p>${html(LOCAL_NCP.pidPaths)}</p>
<p><strong>Different jobs:</strong> ${html(LOCAL_NCP.overview)}</p>
<p><strong>Neural loop:</strong> ${html(LOCAL_NCP.target)}</p>
<p><strong>CREBAIN and Prisoma:</strong> ${html(LOCAL_NCP.environment)}</p>
<p><strong>${html(LOCAL_NCP.title)}.</strong> ${html(LOCAL_NCP.status)}</p>
<p>${html(LOCAL_NCP.availability)} <a href="${LOCAL_NCP.guide}"${extAttrs}>Read about NCP</a>.</p>
<details>
<summary>Components and sensors</summary>
<p>${html(LOCAL_NCP.composition)}</p>
<p>${html(LOCAL_NCP.sensors)}</p>
<p>${html(LOCAL_NCP.assets)}</p>
<p>${html(LOCAL_NCP.example)}</p>
<p>${html(LOCAL_NCP.summary)}</p>
<p>${html(LOCAL_NCP.transport)}</p>
<p>${html(LOCAL_NCP.monitor)}</p>
<p><strong>Scope:</strong> ${html(LOCAL_NCP.boundary)}</p>
${figure("work-graph-local", 566, LOCAL_NCP.summary + " " + LOCAL_NCP.boundary)}
</details>`;
}

function licenseUrls(project) {
  return project.licenses.map((license) => `https://spdx.org/licenses/${license}.html`);
}

function renderProjectSchema(project) {
  const sourceUrl = repoUrl(project);
  const entity = {
    "@type": project.schemaType,
    "@id": `${sourceUrl}#project`,
    name: project.name,
    url: sourceUrl,
    description: project.summary,
    creativeWorkStatus: project.status,
  };
  if (project.alternateName) entity.alternateName = project.alternateName;
  if (project.schemaType === "Dataset") {
    entity.creator = { "@id": PERSON_ID };
  } else {
    entity.author = { "@id": PERSON_ID };
  }
  if (project.schemaType === "SoftwareSourceCode") {
    entity.codeRepository = sourceUrl;
    entity.programmingLanguage = project.languages;
  }
  const licenses = licenseUrls(project);
  if (licenses.length === 1) entity.license = licenses[0];
  if (licenses.length > 1) entity.license = licenses;
  const sameAs = (project.externalLinks || [])
    .filter((link) => link.schemaRelation === "sameAs")
    .map((link) => link.url);
  if (sameAs.length) entity.sameAs = sameAs;
  const basedOn = (project.externalLinks || [])
    .filter((link) => link.schemaRelation === "isBasedOn")
    .map((link) => link.url);
  if (basedOn.length === 1) entity.isBasedOn = basedOn[0];
  if (basedOn.length > 1) entity.isBasedOn = basedOn;
  const identifiers = (project.externalLinks || [])
    .filter((link) => link.identifier && link.schemaRelation === "sameAs")
    .map((link) => `https://doi.org/${link.identifier}`);
  if (identifiers.length === 1) entity.identifier = identifiers[0];
  if (identifiers.length > 1) entity.identifier = identifiers;
  return entity;
}

function renderJsonLd() {
  const profileSameAs = ["https://github.com/sepahead", ...SOCIALS.map((social) => social.href)];
  const graph = [
    {
      "@type": "ProfilePage",
      "@id": PROFILE_ID,
      url: SITE_URL,
      name: `Sepehr Mahmoudian — ${PROFESSIONAL_TITLE} in Berlin`,
      description: `Profile of Sepehr Mahmoudian, a ${PROFILE_DESCRIPTION}`,
      dateCreated: DATE_CREATED,
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      hasPart: PROJECTS.map((project) => ({ "@id": `${repoUrl(project)}#project` })),
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Sepehr Mahmoudian",
      givenName: "Sepehr",
      familyName: "Mahmoudian",
      alternateName: ["sepahead", "torusprime"],
      url: SITE_URL,
      mainEntityOfPage: { "@id": PROFILE_ID },
      image: AVATAR_URL,
      jobTitle: PROFESSIONAL_TITLE,
      description: PROFILE_DESCRIPTION,
      address: { "@type": "PostalAddress", addressLocality: "Berlin", addressRegion: "Berlin", addressCountry: "DE" },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "inquiries",
        url: `${SITE_URL}#contact`,
        availableLanguage: ["English", "German"],
      },
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "Technische Universität Darmstadt",
        url: "https://www.tu-darmstadt.de/",
      },
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "Technische Universität Darmstadt", url: "https://www.tu-darmstadt.de/" },
        { "@type": "CollegeOrUniversity", name: "University College London", url: "https://www.ucl.ac.uk/" },
        { "@type": "CollegeOrUniversity", name: "Anglia Ruskin University", url: "https://www.aru.ac.uk/" },
      ],
      knowsLanguage: ["English", "German", "Persian"],
      knowsAbout: [
        "Formal methods and verification",
        "Lean",
        "SMT",
        "Z3",
        "cvc5",
        "Model checking",
        "Domain-specific AI agents and custom harnesses",
        "LLM and VLM evaluation",
        "Vision-Language-Action (VLA) evaluation",
        "World models",
        "AI traceability and observability",
        "Langfuse",
        "Knowledge graphs",
        "Graph RAG",
        "Computational neuroscience",
        "Closed-loop neural simulation",
        "Partial Information Decomposition",
        "Information-theoretic representation analysis",
        "Workflow automation",
        "Embodied agents",
        "Physical intelligence",
        "Robotics",
        "Synthetic 3D data generation pipelines",
        "Multimodal 3D perception",
        "3D Gaussian splatting",
        "Data provenance",
        "Model validation",
        "Multi-cloud and edge computing",
        "Cloudflare Workers",
        "Peer-reviewed open-source scientific software",
        "Systems engineering",
        "Rust",
        "Python",
        "TypeScript",
        "C++",
        "Tauri",
      ],
      sameAs: profileSameAs,
      subjectOf: [
        { "@type": "DigitalDocument", name: "Sepehr Mahmoudian — English Curriculum Vitae", url: CV_EN_URL, inLanguage: "en", encodingFormat: "application/pdf" },
        { "@type": "DigitalDocument", name: "Sepehr Mahmoudian — Deutscher Lebenslauf", url: CV_DE_URL, inLanguage: "de", encodingFormat: "application/pdf" },
      ],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: "Sepehr Mahmoudian",
      dateCreated: DATE_CREATED,
      inLanguage: "en",
      about: { "@id": PERSON_ID },
    },
    {
      "@type": "ItemList",
      "@id": WORK_ID,
      name: "Selected work",
      numberOfItems: PROJECTS.length,
      itemListElement: PROJECTS.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: { "@id": `${repoUrl(project)}#project` },
      })),
    },
    ...PROJECTS.map(renderProjectSchema),
    {
      "@type": "SoftwareSourceCode",
      "@id": "https://doi.org/10.5281/zenodo.25132267",
      name: "brojapid-activationfunctions v2.0.0",
      description: "Standalone non-peer-reviewed research software for target-correct BROJA-PID analysis of binary contextual neural activation functions (sole author: Sepehr Mahmoudian).",
      url: "https://github.com/sepahead/brojapid-activationfunctions",
      codeRepository: "https://github.com/sepahead/brojapid-activationfunctions",
      datePublished: "2026",
      identifier: "https://doi.org/10.5281/zenodo.25132267",
      author: { "@id": PERSON_ID },
      programmingLanguage: ["Python"],
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": "https://doi.org/10.5281/zenodo.23758548",
      name: "NESTML 9.0.1",
      description: "Peer-reviewed research software release (credited contributor).",
      url: "https://doi.org/10.5281/zenodo.23758548",
      datePublished: "2026",
      identifier: "https://doi.org/10.5281/zenodo.23758548",
      contributor: { "@id": PERSON_ID },
    },
    {
      "@type": "ScholarlyArticle",
      "@id": "https://doi.org/10.5281/zenodo.3885793",
      name: "[Re] Measures for investigating the contextual modulation of information transmission",
      url: "https://doi.org/10.5281/zenodo.3885793",
      datePublished: "2020-06-09",
      identifier: "https://doi.org/10.5281/zenodo.3885793",
      author: { "@id": PERSON_ID },
      isPartOf: { "@type": "Periodical", name: "ReScience C" },
    },
    {
      "@type": "ScholarlyArticle",
      "@id": "https://doi.org/10.3389/fncom.2019.00079",
      name: "Passing the Message: Representation Transfer in Modular Balanced Networks",
      url: "https://doi.org/10.3389/fncom.2019.00079",
      datePublished: "2019",
      identifier: "https://doi.org/10.3389/fncom.2019.00079",
      author: { "@id": PERSON_ID },
      isPartOf: { "@type": "Periodical", name: "Frontiers in Computational Neuroscience" },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Who is Sepehr Mahmoudian?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sepehr Mahmoudian is a high-agency, fast-moving Senior Research Scientist in Berlin with more than ten years of work across systems engineering, formal verification (Lean, SMT/Z3/cvc5), computational neuroscience, and applied AI. He combines doctoral research at Technische Universität Darmstadt with freelance and startup engineering in production-grade agentic AI, workflow automation, LLM/VLM/VLA and world-model evaluation, knowledge graphs, synthetic 3D data pipelines, and custom AI agent harnesses in Rust, Python, TypeScript, and Tauri, alongside open-source contributions including peer-reviewed NESTML and NEST plus oMLX (v0.8.9).",
          },
        },
        {
          "@type": "Question",
          name: "What is Sepehr Mahmoudian's PhD dissertation about?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Supervised by Michael Wibral at Technische Universität Darmstadt, his doctoral thesis — Partial Information Decomposition and Closed-Loop Simulation of Neural and Embodied Systems on Formally Verified Foundations — develops formally checked results on lattice-order implication, log-score/Bayes-risk decomposition, sensor decision-reversal thresholds, support-change continuity, dependent finite-sample bounds, count-to-atom signs, order-independent exact binary64 sums, and continuous/hyperbolic curved-space extensions using Lean 4 and SMT (Z3, cvc5), paired with reproducible closed-loop neural and embodied simulation tools including Engram, pid-rs, CREBAIN, and NCP.",
          },
        },
        {
          "@type": "Question",
          name: "What are his main open-source projects and datasets?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "His highlighted work centers on four flagship systems plus a paired synthetic-3D dataset initiative: Engram (domain-specific agentic system for computational neuroscientists turning papers into knowledge graphs and NEST/NESTML models with budgeted closed-loop healing), pid-rs (safe Rust library with Python bindings for partial information decomposition and mutual information), CREBAIN (standalone 3D embodied-agent simulator fusing Gaussian splats, meshes, and synced camera/audio/thermal feeds), NCP (modular lockstep simulation protocol with Lean-checked protocol claims), and the cobot-atlas / relief-atlas synthetic 3D data generation pipelines & datasets (v1.1.0 with 2,008 unique MIT robot-manipulation objects (each shipping as a GLB mesh plus both SPZ v2 and SOG v2 Gaussian splats) on Hugging Face with HF/Zenodo DOIs, plus a 10,079-item local/cloud disaster-relief mesh & Gaussian-splat pipeline), supported by focused tools for world-model replay, airspace tracking, Gaussian-splat validation, sensor monitoring, scientific figures, and command gating.",
          },
        },
        {
          "@type": "Question",
          name: "Where has he worked and studied?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "He has worked at Neural Frames UG, Merantix AI Campus, Vision Labs UG, Freie Universität Berlin, Georg-August-Universität Göttingen, Goethe-Universität Frankfurt, the Max Planck Institute for Dynamics and Self-Organization, and Forschungszentrum Jülich. He is a PhD candidate (Dr. rer. nat.) at Technische Universität Darmstadt (supervised by Michael Wibral), holds an MRes in Biosciences: Neuroscience with Distinction (Top 10%, CGPA 4.0/4.0; thesis on embodied action and perception, active inference, and reinforcement learning, supervised by Rick Adams, Christoph Mathys, and Karl Friston) from University College London, and a BSc (Hons) in Computer Science with First Class Honours (Top 1%, CGPA 4.0/4.0; honours thesis on intrinsic motivation and embodied agents) from Anglia Ruskin University.",
          },
        },
      ],
    },
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2)
    .replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

function renderLlms() {
  const formatProject = (project) => {
    const links = (project.externalLinks || []).map((link) => `${link.label}: ${link.url}`);
    const extra = links.length ? ` ${links.join("; ")}.` : "";
    return `- [${project.name}](${repoUrl(project)}): ${project.summary}${extra}`;
  };
  const featured = PROJECTS.filter((project) => project.featured).map(formatProject);
  const supporting = PROJECTS.filter((project) => !project.featured).map(formatProject);
  const selectedNames = new Set(PROJECTS.map((project) => project.name.toLowerCase()));
  const more = REPOS
    .filter((repo) => !selectedNames.has(repo.name.toLowerCase()))
    .map((repo) => `- [${repo.name}](https://github.com/sepahead/${repo.name}): ${repo.full}.`);
  const socials = SOCIALS.map((social) => `- ${social.name}: ${social.href}`);
  return `<!-- Generated by scripts/sync-selected-work.mjs; edit scripts/data.mjs or this generator, not this file. -->
# Sepehr Mahmoudian

> High-agency, fast-moving Senior Research Scientist in Berlin with more than
> ten years of work across systems engineering, formal verification (Lean,
> SMT/Z3/cvc5), computational neuroscience, and applied AI. Delivers
> production-grade agentic AI, workflow automation, domain-specific AI agents
> and custom harnesses, knowledge graphs, Graph RAG, synthetic 3D data
> generation pipelines, embodied agents, and evaluation tools for LLMs, VLMs,
> VLAs, world models, and multimodal 3D systems in Rust, Python, TypeScript,
> and Tauri, alongside open-source contributions including peer-reviewed NESTML and NEST plus oMLX (v0.8.9).
> GitHub member since 2014.

## Focus
Production-grade agentic AI, workflow automation, systems engineering, formal
methods and verification (Lean 4, SMT: Z3, cvc5), domain-specific AI agents and
custom harnesses, LLM/VLM/VLA and world-model evaluation, AI traceability and
observability (Langfuse), knowledge graphs, Graph RAG, Partial Information
Decomposition (PID — discrete, continuous, and curved-space/hyperbolic),
information-theoretic representation analysis, computational neuroscience,
embodied agents, physical intelligence, robotics, synthetic 3D data generation
pipelines, multimodal 3D perception, 3D Gaussian splatting, data provenance,
model validation, multi-cloud and edge computing (Cloudflare Workers, GCP, AWS,
Azure), open-source scientific & AI software (peer-reviewed NESTML, NEST; oMLX v0.8.9), Rust,
Python, TypeScript, C++, and Tauri.

## Current research
PhD dissertation at Technische Universität Darmstadt (Supervisor: Michael
Wibral): "Partial Information Decomposition and Closed-Loop Simulation of Neural
and Embodied Systems on Formally Verified Foundations." The thesis develops
formally checked results covering lattice-order implication, log-score/Bayes-risk
decomposition, sensor decision-reversal thresholds, support-change continuity,
dependent finite-sample estimation bounds, count-to-atom signs, order-independent
exact binary64 sums, and continuous and hyperbolic curved-space limits using
Lean 4 and SMT (Z3, cvc5), paired with reproducible closed-loop neural and
embodied simulation tools including Engram (rubric-graded, budgeted closed-loop
paper-to-NEST/NESTML modeling), pid-rs, CREBAIN, and NCP.

## Unlisted mural archive
The animated mural system is intentionally omitted from the visible GitHub
profile and Pages homepage. Its complete archive remains directly accessible:

- Five cinematic mural stories: ${MURAL_URL}
- Twenty-five art directions: ${MURAL_ATLAS_URL}

## Selected work

### Featured projects and datasets
${featured.join("\n")}

### Supporting tools and modules
${supporting.join("\n")}

## Optional NCP compositions
${LOCAL_NCP.overview}
${LOCAL_NCP.composition}
Target workflow: ${LOCAL_NCP.target}
${LOCAL_NCP.sensors}
${LOCAL_NCP.assets}
${LOCAL_NCP.reading}
${LOCAL_NCP.pidPaths}
${LOCAL_NCP.environment}
${LOCAL_NCP.example}
${LOCAL_NCP.summary}
${LOCAL_NCP.transport}
${LOCAL_NCP.monitor}
${LOCAL_NCP.boundary}
${LOCAL_NCP.availability}
${LOCAL_NCP.research}
${LOCAL_NCP.status}
NCP repository and release status: ${LOCAL_NCP.guide}

## More repositories
${more.join("\n")}

## Background
- 2026–2027: Independent AI Engineer & PhD Candidate (Freelancer & Technische Universität Darmstadt) — formal methods and verification (Lean, SMT), biophysical/functional neural models, Partial Information Decomposition (PID), closed-loop neural control, training/fine-tuning custom models, synthetic 3D data generation pipelines & datasets (cobot-atlas, relief-atlas), data science/engineering in Python, Rust, TypeScript, and Tauri; freelance contracts shipping workflow automation, production-grade agentic workflows and custom AI agent harnesses for domain-specific applications, world-model and Vision-Language-Action (VLA) evaluation, multimodal 3D perception, and data and reporting tools.
- 2026: Senior AI Engineer, Neural Frames UG (Berlin & Hamburg) — evaluated LLMs, VLMs, and end-to-end pipelines for a production-grade generative media product, used Langfuse for tracing and observability, and contributed to associated Python evaluation and inference pipelines.
- 2025–2026: AI Engineering Resident, Merantix AI Campus (Hacker Room, cohort 2; Berlin) — generative media with 3D Gaussian splatting and diffusion models, confidential-computing smart contracts in Rust for private vote tallying, and multi-cloud & edge-computing infrastructure across Cloudflare Workers, D1, R2, Google Cloud Run, and AWS EC2.
- 2024–2025: Senior AI Engineer, Vision Labs UG (Berlin & Hamburg) — direct startup-client AI delivery, prompt optimization and LLM evaluation/observability with DSPy and Langfuse, and multi-cloud Azure/GCP data & MLOps pipelines with staging, automated tests, and CI/CD.
- 2015–2024: Research Scientist / Associate across Freie Universität Berlin, Georg-August-Universität Göttingen, Goethe-Universität Frankfurt, Max Planck Institute for Dynamics and Self-Organization, and Forschungszentrum Jülich — large-scale C/C++/Python neural simulation, RAG workflows, PID/information theory, and reinforcement learning.
- Education: PhD Candidate (Dr. rer. nat.), Technische Universität Darmstadt (Supervisor: Michael Wibral); MRes in Biosciences: Neuroscience (Distinction, Top 10%, CGPA 4.0/4.0; thesis on embodied action and perception, active inference, and reinforcement learning; Supervisors: Rick Adams, Christoph Mathys, and Karl Friston), University College London; BSc (Hons) in Computer Science (First Class Honours, Top 1%, CGPA 4.0/4.0; honours thesis on intrinsic motivation and embodied agents), Anglia Ruskin University.
- Location & availability: Berlin-Brandenburg, Germany; available from May 2027; English (fluent), German (good), Persian (native).

## Research and writing
- Linssen, N Babu, Mahmoudian, Rumpe, & Morrison (2026). NESTML 9.0.1 (peer-reviewed research software, credited contributor). https://doi.org/10.5281/zenodo.23758548
- oMLX v0.8.9 (open-source Apple Silicon MLX inference server, credited contributor). https://github.com/jundot/omlx/releases/tag/v0.8.9
- Mahmoudian (2026). Cobot Atlas (v1.1.0) — online/offline Python synthetic 3D generation pipeline and published MIT robot-manipulation dataset (2,008 unique objects, each with GLB mesh + both SPZ v2 and SOG v2 Gaussian splats) on Hugging Face. Hugging Face: https://doi.org/10.57967/hf/9199 · Zenodo: https://doi.org/10.5281/zenodo.25641695
- Mahmoudian (2026). Relief Atlas — local/cloud synthetic 3D data generation pipeline (10,079-item manifest, policy screening, QA-gated mesh & Gaussian-splat export). https://github.com/sepahead/relief-atlas
- Mahmoudian (2026). pid-rs — safe Rust library with Python bindings for partial information decomposition and mutual information, with reports on sensor summaries, contribution signs, and estimator assumptions. https://github.com/sepahead/pid-rs
- Mahmoudian (2026). brojapid-activationfunctions v2.0.0 — standalone target-correct BROJA-PID analysis of binary contextual neural activation functions (non-peer-reviewed standalone software; sole author). https://doi.org/10.5281/zenodo.25132267 · https://github.com/sepahead/brojapid-activationfunctions
- [[Re] Measures for investigating the contextual modulation of information transmission](https://doi.org/10.5281/zenodo.3885793): ReScience C 6(3), 2020 (peer-reviewed); reproducibility repository: https://github.com/sepahead/mahmoudian-2020-rescience.
- [Passing the Message: Representation Transfer in Modular Balanced Networks](https://doi.org/10.3389/fncom.2019.00079): Frontiers in Computational Neuroscience 13, 79, 2019 (peer-reviewed).
- Peer-reviewed research software (credited contributor): NEST 2.14.0 (https://doi.org/10.5281/zenodo.882971) and NEST 2.12.0 (https://doi.org/10.5281/zenodo.259534).
- Google Scholar: https://scholar.google.com/citations?user=t3PSg8kAAAAJ
- Substack: https://substack.com/@torusprime

## Curriculum vitae
- Edition chooser: ${CV_URL}
- English PDF (4-page public edition, including curated publications & research outputs): ${CV_EN_URL}
- German PDF (4-page public edition, including curated publications & research outputs): ${CV_DE_URL}

## Links & contact
- Web: ${SITE_URL}
${socials.join("\n")}
- GitHub: https://github.com/sepahead
- Contact: sepmhn [at] gmail [dot] com (interactive reveal and copy at ${SITE_URL}#contact)
`;
}

function renderSitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE_URL}</loc>
  </url>
  <url>
    <loc>${CV_URL}</loc>
  </url>
  <url>
    <loc>${SITE_URL}diagrams/</loc>
  </url>
  <url>
    <loc>${MURAL_URL}</loc>
  </url>
  <url>
    <loc>${MURAL_ATLAS_URL}</loc>
  </url>
  <url>
    <loc>${CV_EN_URL}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${CV_EN_URL}" />
    <xhtml:link rel="alternate" hreflang="de" href="${CV_DE_URL}" />
  </url>
  <url>
    <loc>${CV_DE_URL}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${CV_EN_URL}" />
    <xhtml:link rel="alternate" hreflang="de" href="${CV_DE_URL}" />
  </url>
</urlset>
`;
}

const outputs = new Map();
const readmePath = resolve(ROOT, "README.md");
let readme = readFileSync(readmePath, "utf8");
readme = replaceRegion(readme, "selected-work:readme", renderReadmeCards(), "README.md");
readme = replaceRegion(readme, "ecosystem:readme", renderEcosystem(), "README.md");
outputs.set(readmePath, readme);

const indexPath = resolve(ROOT, "docs", "index.html");
let index = readFileSync(indexPath, "utf8");
index = replaceRegion(index, "selected-work:jsonld", renderJsonLd(), "docs/index.html");
index = replaceRegion(index, "selected-work:html", renderVisibleWork(), "docs/index.html");
index = replaceRegion(index, "ecosystem:html", renderEcosystem(true), "docs/index.html");
outputs.set(indexPath, index);
outputs.set(resolve(ROOT, "docs", "llms.txt"), renderLlms());
outputs.set(resolve(ROOT, "docs", "sitemap.xml"), renderSitemap());
for (const stem of ["work-graph", "work-graph-local", "work-graph-still", "work-graph-local-still"]) {
  for (const theme of ["light", "dark"]) {
    const filename = `${stem}-${theme}.svg`;
    outputs.set(resolve(ROOT, "docs", "diagrams", filename), readFileSync(resolve(ROOT, "assets", filename), "utf8"));
  }
}

let drift = false;
for (const [path, expected] of outputs) {
  let current = "";
  try {
    current = readFileSync(path, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (current === expected) continue;
  const relativePath = path.slice(ROOT.length + 1);
  if (mode === "--check") {
    console.error(`[content] out of date: ${relativePath}`);
    drift = true;
  } else {
    writeFileSync(path, expected);
    console.log(`[content] wrote ${relativePath}`);
  }
}

if (drift) {
  console.error("[content] run: node scripts/sync-selected-work.mjs --write");
  process.exit(1);
}

if (!drift && mode === "--check") console.log("[content] generated surfaces are in sync");
