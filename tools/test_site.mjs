import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const root = fileURLToPath(new URL("../site/", import.meta.url));
const evidence =
  process.env.SITE_EVIDENCE_DIR ||
  fileURLToPath(new URL("../dist/site-evidence/", import.meta.url));
await mkdir(evidence, { recursive: true });
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".md": "text/plain",
  ".txt": "text/plain",
};
const server = createServer(async (req, res) => {
  try {
    const path = resolve(
      root,
      "." +
        decodeURIComponent(
          new URL(req.url, "http://localhost").pathname,
        ).replace(/\/$/, "/index.html"),
    );
    if (!path.startsWith(root.endsWith(sep) ? root : root + sep))
      throw Error("Path outside site");
    const data = await readFile(path);
    res.writeHead(200, {
      "Content-Type": mime[extname(path)] || "application/octet-stream",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? {executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH} : {}) });
const reports = [];
try {
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 1000 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(() => document.fonts.check("16px Inter")),
      "Font failed to load",
    );
    assert.equal(
      await page.evaluate(
        () =>
          Math.max(
            document.documentElement.scrollWidth,
            document.body.scrollWidth,
          ) > innerWidth,
      ),
      false,
      `Overflow at ${width}`,
    );
    assert.equal(await page.locator(".principle").count(), 8);
    const prompts = await page.locator('#use-cases blockquote').allTextContents();
    assert.equal(prompts.length, 4);
    assert.ok(prompts.every(prompt => prompt.includes('$dazzler-frontend')));
    await page.locator('.opening a[href="#companion-tools"]').click();
    assert.ok(await page.locator('#companion-tools a[href="https://github.com/jongos/Dazzler"]').isVisible());
    await page.locator('#companion-tools').screenshot({path:resolve(evidence,`dazzler-${width}.png`)});
    await page.locator('#related-work').screenshot({path:resolve(evidence,`research-${width}.png`)});
    const boards = page.locator('.station-row');
    assert.deepEqual(await page.locator('.station-variant h4 span').allTextContents(),['Reference','0 / 6','6 / 9']);
    const boardStyles = () => boards.evaluateAll(rows => rows.map(row => [
      getComputedStyle(row).backgroundColor, ...[...row.querySelectorAll('dd')].map(cell => {
        const style=getComputedStyle(cell);
        return [cell.innerText,style.color,style.font];
      })
    ]));
    const styled = await boardStyles();
    assert.notDeepEqual(styled[0],styled[1]);
    await page.locator('#neutral-board').focus();
    await page.keyboard.press('Space');
    const neutral = await boardStyles();
    assert.deepEqual(neutral[0],neutral[1]);
    assert.equal(neutral[2][1][0],'6');
    assert.equal(neutral[0][1][0],'17:24');
    await page.locator('#station-study summary').click();
    assert.equal(await page.locator('#station-study li').count(),6);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.locator('#station-study summary').click();
    await page.locator('#neutral-board').uncheck();
    await page.locator('#canvas').screenshot({path:resolve(evidence,`canvas-${width}.png`)});
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .filter((a) => !document.getElementById(a.hash.slice(1)))
        .map((a) => a.hash),
    );
    assert.deepEqual(missing, []);
    const initialPrompt=await page.locator('#sample-prompt').textContent();
    const initialPoints=await page.locator('[data-point]').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('cx'),n.getAttribute('cy')]));
    await page.locator("#structure").focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator("#structure-value").textContent(), "66");
    await page.locator('#expression').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#expression-value').textContent(),'46');
    assert.notEqual(await page.locator('#sample-prompt').textContent(),initialPrompt);
    assert.notDeepEqual(await page.locator('[data-point]').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('cx'),n.getAttribute('cy')])),initialPoints);
    const states=[];
    for(const [structure,expression] of [[0,0],[0,100],[100,0],[100,100],[40,75]]) {
      await page.locator('#structure').fill(String(structure));
      await page.locator('#expression').fill(String(expression));
      assert.equal(await page.locator('.study-controls input[type="range"]').count(),2);
      assert.equal(await page.locator('#study').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(32, 33, 29)');
      assert.equal(await page.locator('[data-point="0"]').evaluate(n=>getComputedStyle(n).stroke),'rgb(236, 233, 223)');
      const depth=Math.round(expression/100*(1-structure/100)*100);
      assert.equal(await page.locator('#depth-value').textContent(),`${depth}/100`);
      assert.ok((await page.locator('#sample-prompt').textContent()).includes(`Depth: ${depth}/100`));
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Study overflow ${width}/${structure}/${expression}`);
      states.push(await page.locator('#specimen').evaluate(n=>({font:getComputedStyle(n.querySelector('h3')).fontFamily,gap:getComputedStyle(n).gap,color:getComputedStyle(n).backgroundColor})));
      await page.locator('.experiment').screenshot({path:resolve(evidence,`study-${width}-${structure}-${expression}.png`)});
    }
    assert.ok(new Set(states.map(s=>s.font)).size>=3);
    assert.ok(new Set(states.map(s=>s.gap)).size>1);
    assert.ok(new Set(states.map(s=>s.color)).size>1);
    assert.equal(await page.locator('[data-point="0"]').evaluate(n=>getComputedStyle(n).transitionDuration),'0s');
    await page.locator('#structure').fill('65');
    await page.locator('#expression').fill('45');
    await page.addScriptTag({
      path:
        process.env.AXE_SCRIPT ||
        fileURLToPath(import.meta.resolve("axe-core/axe.min.js")),
    });
    const audit = await page.evaluate(() =>
      axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      }),
    );
    assert.deepEqual(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      [],
      `Accessibility violations at ${width}`,
    );
    assert.deepEqual(errors, []);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({
      path: resolve(evidence, `page-${width}.png`),
      fullPage: true,
    });
    if (width === 1440) {
      await page.screenshot({ path: resolve(evidence, "hero.png") });
      await page
        .locator(".experiment")
        .screenshot({ path: resolve(evidence, "experiment.png") });
    }
    reports.push({
      width,
      overflow: false,
      localFont: true,
      principles: 8,
      keyboardInteraction: "pass",
      axeViolations: 0,
      axeIncomplete: audit.incomplete.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    });
    await page.close();
  }
  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:1000}});
  await staticPage.goto(`http://127.0.0.1:${server.address().port}/`);
  assert.ok((await staticPage.locator('#sample-prompt').textContent()).includes('Create a field-notes page'));
  assert.equal(await staticPage.locator('[data-point]').count(),48);
  assert.equal(await staticPage.locator('#specimen').isVisible(),true);
  await staticPage.locator('#neutral-board').check();
  assert.equal(await staticPage.locator('.station-row.night').evaluate(row=>getComputedStyle(row).backgroundColor),'rgb(255, 255, 255)');
  await staticPage.close();
  await writeFile(
    resolve(evidence, "report.json"),
    JSON.stringify({ checkedAt: new Date().toISOString(), reports }, null, 2),
  );
  console.log(JSON.stringify(reports, null, 2));
} finally {
  await browser.close();
  server.close();
}
