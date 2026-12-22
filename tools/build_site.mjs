import { readFile, writeFile, mkdir } from "node:fs/promises";
import {studyMarkup} from './study_markup.mjs';
import {stationMarkup} from './station_markup.mjs';
const root = new URL("../", import.meta.url),
  out = new URL("site/", root);
const m = JSON.parse(await readFile(new URL("manifesto.json", out), "utf8"));
const esc = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
await mkdir(out, { recursive: true });
const portableZip = "https://github.com/jongos/style-science/releases/download/v0.3.0/style-science-gdc-0.3.0-de8950bc4ea4940cb4588fda6138ea4be4560e54-b7831a7de9037c8fad7f17841a18d34be343f5b7af75fd622267976a89c67599.zip";
const releasePage = "https://github.com/jongos/style-science/releases/tag/v0.3.0";
const dazzler = "https://github.com/jongos/Dazzler";
const publications = [
  ["Read the Working Paper", "docs/research/design-reasoning.md"],
  ["Illustrated PDF", "output/pdf/style-science-working-paper-01.pdf"],
  ["Editable Word Document", "docs/research/design-reasoning.docx"],
  ["Mathematical Companion", "docs/research/language.md"],
  ["First Lesson — What Fits?", "docs/elements/01-what-fits.md"],
].map(([label, path]) => [label, "https://github.com/jongos/style-science/blob/main/" + path]);
const useCases = [
  {
    title: "Review an Agent’s Design Decisions",
    audience: "Developer building a landing page",
    prompt: "Use $dazzler-frontend to review this landing page for first-time visitors. Explain how the layout guides them toward signing up. Check the headline and button contrast, and flag assumptions about the audience.",
    result: "A walkthrough of the visual hierarchy, contrast results for the supplied colors and reasons for each suggested change. Whether visitors actually notice the button is a question for user testing."
  },
  {
    title: "Explore Competing Product Ideas",
    audience: "Product designer planning a dashboard",
    prompt: "Use $dazzler-frontend to explore two ideas with the same invoices, permissions and actions. One helps me look up a customer. The other helps me decide which overdue invoice needs attention first. Show the route to the same payment record in both before choosing colors or type.",
    result: "Two starting points and a map of the decisions along each path. Compare both with past proposals. Check that the same information and actions remain available. Test the routes with users before claiming either one is faster."
  },
  {
    title: "Check Design System Consistency",
    audience: "Engineering team preparing a release",
    prompt: "Use $dazzler-frontend to compare these settings screens with our approved colors, typography, spacing and component rules. Show the expected and observed values and flag anything you cannot verify.",
    result: "A list of differences tied to specific screens and rules. For example, the agent can report a measured 12 px gap against a 16 px requirement. Unsupported rules stay on a manual review list. Repeat the same checks after changes."
  },
  {
    title: "Turn a Brief Into Requirements",
    audience: "Founder commissioning a financial services site",
    prompt: "We want a sophisticated, trustworthy and contemporary site that feels approachable. Use $dazzler-frontend to turn that direction into design requirements. Explain your assumptions and suggest how to check each one.",
    result: "A draft brief with proposed type, color and layout choices. For example, the team can check whether fees appear before signup and remain readable on mobile. Ask customers separately whether the site feels trustworthy."
  }
];
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Style Science — Design Reasoning for AI Agents</title><meta name="description" content="Study the mathematics of design decisions. Read the research, apply it with Dazzler or run independent design checks with the Generative Design Canvas.">
<meta name="theme-color" content="#ece9df"><link rel="icon" href="./mark.svg" type="image/svg+xml"><link rel="stylesheet" href="./style.css"><link rel="preload" href="./fonts/InterVariable.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:title" content="Style Science — Design Reasoning for AI Agents"><meta property="og:description" content="${esc(m.introduction)}"><meta property="og:type" content="website"><meta property="og:url" content="https://jongos.github.io/style-science/"><link rel="canonical" href="https://jongos.github.io/style-science/"></head>
<body><a class="skip" href="#manifesto">Skip to the manifesto</a>
<header class="mast"><a class="wordmark" href="#top" aria-label="Style Science home"><span class="mark" aria-hidden="true">✳</span> Style Science</a><nav aria-label="Primary"><a href="#manifesto">Manifesto</a><a href="#canvas">The Canvas</a><a href="https://github.com/jongos/style-science">Source ↗</a></nav></header>
<main id="top"><section class="hero" aria-labelledby="hero-title"><div class="hero-meta"><span>Design / intelligence / responsibility</span><span>Statement 002 — December 2026</span></div>
<h1 id="hero-title">Design Deserves<br><span>Better Questions.</span></h1>
<div class="hero-bottom"><div class="study-mark" aria-hidden="true"><svg viewBox="0 0 240 180"><path d="M0 90h240M120 0v180"/><circle cx="120" cy="90" r="69"/><rect x="70" y="40" width="100" height="100"/><circle class="point" cx="170" cy="40" r="8"/><path d="M12 168L228 12"/></svg><span>Form is a relationship.</span></div><div class="opening"><p class="lead">${esc(m.introduction)}</p><p>${esc(m.position)}</p><a class="read-link" href="#manifesto">Read Our Commitments <span aria-hidden="true">↓</span></a><a class="read-link" href="#use-cases">Explore Four Use Cases <span aria-hidden="true">↓</span></a><a class="read-link" href="#install">Try the GDC Core <span aria-hidden="true">↓</span></a><a class="read-link" href="#companion-tools">Use Style Science With Dazzler <span aria-hidden="true">↓</span></a></div></div></section>
<section class="manifesto section" id="manifesto" aria-labelledby="manifesto-title"><div class="section-label"><span>01 / The manifesto</span><h2 id="manifesto-title">Eight Commitments<br>to Better Work.</h2><p>For the people who build design systems.<br>And the systems that make designs.</p></div><div class="principles">${m.principles.map((p, i) => `<article class="principle"><span class="number" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p></div></article>`).join("")}</div></section>
${studyMarkup()}
<section class="canvas section" id="canvas" aria-labelledby="canvas-title"><div class="section-label"><span>03 / From conviction to code</span><h2 id="canvas-title">The Generative<br>Design Canvas.</h2>${await stationMarkup()}</div>
<div class="canvas-body"><p class="lead">From design to mathematics.<br>From mathematics to design.</p>
<p>The Generative Design Canvas gives people and AI agents a shared way to describe a design and test a change. Try these four questions with the station boards.</p>
<dl class="method">
<dt>Deconstruction</dt><dd>What belongs together? A departure, a destination and a platform describe one service.</dd>
<dt>Reasoning</dt><dd>What matters most right now? A traveler who knows the departure time might need the new platform first.</dd>
<dt>Experimentation</dt><dd>What changes if the platform leads? Keep all three facts and compare the relationships. Then test whether people find the platform faster.</dd>
<dt>Synthesis</dt><dd>Where else does that idea belong? Try leading a theater call sheet with a changed rehearsal room. Check that the time and cast remain easy to find.</dd>
</dl>
<p class="boundary">The board comparison is an experiment in the source repository. The public preview checks contrast, overflow, text presence and style locks. It reports pass, fail or unknown.</p><div id="install" class="install">
<h3>Try a contrast check.</h3>
<a class="source-link" href="${portableZip}">Download v0.3.0 preview (ZIP) <span aria-hidden="true">↓</span></a>
<p>Extract the ZIP. Open a terminal in the <code>style-science</code> folder and choose either runtime. No third-party packages are required.</p>
<details open><summary>Node.js 22+</summary><pre><code>${esc(`node --input-type=module -e "import { contrast } from './engine.mjs'; console.log(contrast('#000000', '#ffffff'));"`)}</code></pre></details>
<details><summary>Python 3.10+</summary><pre><code>${esc(`python -c "from gdc import contrast; print(contrast('#000000', '#ffffff'))"`)}</code></pre><p>Use <code>python3</code> if needed.</p></details>
<p>Expect <strong>21</strong> or <strong>21.0</strong>. Black text on white has a contrast ratio of 21:1. Try changing one color to see how the ratio changes.</p>
<a class="source-link" href="${releasePage}">Release notes and checksums <span aria-hidden="true">↗</span></a>
</div></div></section>
<section class="section use-cases" id="use-cases" aria-labelledby="use-title">
<div class="section-label"><span>04 / Use cases</span><h2 id="use-title">Four Questions<br>for Dazzler.</h2>
<p>Give <a href="${dazzler}">Dazzler</a> the brief, the designs and any measurements you have. Ask it to explain the tradeoffs. For checks you can run yourself, GDC reports pass, fail or unknown.</p>
<a class="source-link" href="#install">Try the Core <span aria-hidden="true">↑</span></a></div>
<div>${useCases.map((item, i) => `<article class="use-case">
<span class="eyebrow">0${i + 1} / ${esc(item.audience)}</span>
<h3>${esc(item.title)}</h3>
<h4>Example prompt</h4>
<blockquote>${esc(item.prompt)}</blockquote>
<h4>What to expect</h4>
<p>${esc(item.result)}</p>
</article>`).join("")}</div>
</section>
<section class="canvas section" id="related-work" aria-labelledby="related-work-title">
<div class="section-label"><span>05 / Working paper 01 · Draft 0.1</span><h2 id="related-work-title">${esc(m.paperTitle)}</h2></div>
<div class="canvas-body"><p class="lead">${esc(m.paperSummary)}</p>
${publications.map(([label, url]) => `<a class="source-link" href="${url}">${esc(label)} <span aria-hidden="true">↗</span></a>`).join("\n")}
<h3>Work That Informs Ours</h3><p>${esc(m.researchAcknowledgment)}</p><a class="source-link" href="./related-work.md">Read the Sources and Research Questions</a></div></section>
<section class="canvas section" id="companion-tools" aria-labelledby="companion-title">
<div class="section-label"><span>06 / Design in practice</span><h2 id="companion-title">Apply It With<br>Dazzler.</h2></div>
<div class="canvas-body"><p class="lead">${esc(m.practice)}</p>
<p>Try asking <code>$dazzler-frontend</code> to keep the price readable without shrinking the type. Which change would it make, and how would it check that the fix holds on a wider screen?</p>
<a class="source-link" href="${dazzler}">Get Dazzler on GitHub <span aria-hidden="true">↗</span></a>
<h3>Test the Result</h3><p>Give <a href="https://github.com/jongos/Longshot"><strong>Longshot</strong></a> the same checkout. Ask <code>$longshot-human-centered-ui</code> to find the total, reach the payment button and report where the task breaks down.</p>
<a class="source-link" href="https://jongos.github.io/Longshot/">Meet Longshot <span aria-hidden="true">↗</span></a></div></section>
<section class="closing" aria-label="Our commitment"><p>${esc(m.closing)}</p><div class="pledge"><span class="mark" aria-hidden="true">✳</span><p>${esc(m.pledge)}</p></div></section><section id="related-projects" class="family-editorial" aria-label="Related projects"><h2>Find Your Next Question.</h2><p><a href="https://github.com/jongos/Dazzler">Dazzler</a> creates and refines interfaces, documents and slides. <a href="https://github.com/jongos/Longshot">Longshot</a> tests interface tasks and reports reproducible findings. <a href="https://github.com/jongos/Spiral">Spiral</a> finds gaps in workflow handoffs, ownership and recovery. <a href="https://github.com/jongos/Shatterstar">Shatterstar</a> simplifies products while preserving important tasks. <a href="https://github.com/jongos/Mojo">Mojo</a> makes AI outputs clear and direct. <a href="https://github.com/jongos/Colossus">Colossus</a> helps you review workspace files before cleanup.</p><p>Explore the <a href="https://github.com/jongos/Hex-Men">Hex Men collection</a>. Choose the tool that fits your task.</p></section></main>
<footer><div><strong>Style Science</strong><span>An open investigation into design.</span></div><div class="footer-links"><a href="./manifesto.md">Read as Text ↗</a><a href="https://github.com/jongos/style-science">GitHub ↗</a><a href="#top">Back to Top ↑</a></div><p class="credits">Original manifesto by Style Science. Design by <a href="https://jongos.github.io/Dazzler/">Dazzler</a>. Typographic voice: Inter by Rasmus Andersson. <a href="./fonts/LICENSE.txt">Font license</a>. Written in the tradition of principled industrial design; not a text by or an endorsement from Dieter Rams.</p></footer><script type="module" src="./app.js"></script></body></html>`;
await writeFile(new URL("index.html", out), html);
// Research stays in the repository, not in the Pages artifact.
const relatedWork = (await readFile(new URL("RELATED-WORK.md", root), "utf8"))
  .replace(/\]\(([^()\s]+)\)/g, (link, target) =>
    /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target) ? link :
      `](https://github.com/jongos/style-science/blob/main/${target.replace(/^\.\//, '')})`);
await writeFile(new URL("related-work.md", out), relatedWork);
await writeFile(
  new URL("manifesto.md", out),
  `# ${m.title}\n\n${m.introduction}\n\n${m.position}\n\n${m.principles.map((p, i) => `## ${i + 1}. ${p.title}\n\n${p.body}`).join("\n\n")}\n\n## ${m.paperTitle}\n\nWorking paper 01, draft 0.1\n\n${m.paperSummary}\n\n${publications.map(([label, url]) => `- [${label}](${url})`).join("\n")}\n\n## Design in Practice\n\n${m.practice}\n\n[Get Dazzler on GitHub](${dazzler})\n\n## Work That Informs Ours\n\n${m.researchAcknowledgment}\n\n[Sources and research questions](./related-work.md)\n\n${m.closing}\n\n${m.pledge}\n\n---\n\nFirst published October 2026. Revised December 2026.\n`,
);
console.log("Built Style Science landing page and text edition.");
