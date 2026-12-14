import { mkdir, readFile, rm, writeFile, cp, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SITE } from "../site.config.js";
import { pages, tools, guides } from "../src/content/index.js";
import { renderPage, pagePath } from "../src/site/layout.js";
import { textLength, stripTags } from "../src/site/html.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const problems = [];
const report = [];

function pageFile(page) {
  const urlPath = pagePath(page).replace(/^\/+|\/+$/g, "");
  if (!urlPath) return path.join(dist, "index.html");
  return path.join(dist, urlPath, "index.html");
}

function stats(chunk) {
  const text = stripTags(chunk);
  return { chars: text.length, nospace: text.replace(/\s/g, "").length };
}

function guideStats(page) {
  const idx = page.body.lastIndexOf('<section class="section">');
  const chunk = idx >= 0 ? page.body.slice(idx) : page.body;
  return stats(chunk);
}

function validate(page) {
  const where = pagePath(page);
  if (!page.title || page.title.length > 70) {
    problems.push(`${where}: title must be 1-70 chars (got ${page.title?.length})`);
  }
  if (!page.description || page.description.length < 60 || page.description.length > 170) {
    problems.push(`${where}: meta description must be 60-170 chars (got ${page.description?.length})`);
  }
  const emDash = /[\u2014\u2013]/.test(page.body) || /[\u2014\u2013]/.test(page.description);
  if (emDash) problems.push(`${where}: contains an em dash or en dash`);

  if (page.kind === "tool") {
    const { chars, nospace } = guideStats(page);
    if (chars < 1800) problems.push(`${where}: guide text ${chars} chars, needs >= 1800`);
    if (nospace < 1400) problems.push(`${where}: guide text ${nospace} chars without spaces, needs >= 1400`);
    if (!page.faq || page.faq.length < 5) problems.push(`${where}: needs at least 5 FAQ items`);
    if (!page.lead) problems.push(`${where}: missing lead`);
    report.push(`${where} guide=${chars} chars (${nospace} without spaces), faq=${page.faq.length}`);
  }
  if (page.kind === "guide") {
    const { chars, nospace } = stats(page.body);
    if (chars < 1800) problems.push(`${where}: article ${chars} chars, needs >= 1800`);
    if (nospace < 1400) problems.push(`${where}: article ${nospace} chars without spaces, needs >= 1400`);
    if (!page.faq || page.faq.length < 5) problems.push(`${where}: needs at least 5 FAQ items`);
    report.push(`${where} article=${chars} chars (${nospace} without spaces), faq=${page.faq?.length ?? 0}`);
  }
  if (page.kind === "tool" || page.kind === "guide") {
    if (!/<table|class="table-scroll"/.test(page.body)) {
      problems.push(`${where}: needs at least one table for practical examples`);
    }
  }
  if (!stripTags(page.body).length) problems.push(`${where}: empty body`);
}

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  const entries = await readdir(from, { withFileTypes: true });
  for (const entry of entries) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) {
      await copyDir(src, dest);
    } else {
      await cp(src, dest);
    }
  }
}

function sitemap() {
  const rows = pages.map((page) => {
    const loc = SITE.url + pagePath(page);
    const priority = page.kind === "home" ? "1.0" : page.kind === "tool" ? "0.9" : page.kind === "guide" ? "0.7" : "0.3";
    const changefreq = page.kind === "tool" ? "monthly" : "yearly";
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${SITE.updated}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

async function main() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  for (const page of pages) {
    validate(page);
    const html = renderPage(page, tools);
    const file = pageFile(page);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html, "utf8");
    report.push(`built ${path.relative(dist, file)} (${Math.round(Buffer.byteLength(html) / 1024)}KB)`);
  }

  // Assets
  await mkdir(path.join(dist, "assets"), { recursive: true });
  await cp(path.join(root, "src/styles/main.css"), path.join(dist, "assets/main.css"));
  await cp(path.join(root, "src/assets/dawith-ci.png"), path.join(dist, "assets/dawith-ci.png"));
  await cp(path.join(root, "src/assets/favicon-32.png"), path.join(dist, "assets/favicon-32.png"));
  await cp(path.join(root, "src/assets/favicon-192.png"), path.join(dist, "assets/favicon-192.png"));
  await cp(path.join(root, "src/assets/apple-touch-icon.png"), path.join(dist, "assets/apple-touch-icon.png"));
  await cp(path.join(root, "src/assets/og.png"), path.join(dist, "assets/og.png"));
  await copyDir(path.join(root, "src/ui"), path.join(dist, "assets/ui"));
  await copyDir(path.join(root, "src/lib"), path.join(dist, "assets/lib"));

  await writeFile(
    path.join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\nDisallow: /404.html\nDisallow: /cdn-cgi/\n\nSitemap: ${SITE.url}/sitemap.xml\n`,
    "utf8"
  );
  await writeFile(path.join(dist, "ads.txt"), `${SITE.adsTxt}\n`, "utf8");
  await writeFile(path.join(dist, "sitemap.xml"), sitemap(), "utf8");
  await writeFile(path.join(dist, "_headers"), `/assets/*\n  Cache-Control: public, max-age=86400\n`, "utf8");
  await writeFile(path.join(dist, ".nojekyll"), "", "utf8");

  const notFound = renderPage(
    {
      kind: "page",
      slug: "404",
      path: "/404.html",
      title: "페이지를 찾을 수 없습니다 | 수당계산소",
      description: "요청한 페이지를 찾을 수 없습니다. 계산기 목록으로 이동해 주세요.",
      h1: "페이지를 찾을 수 없습니다",
      noindex: true,
      body: `<div class="wrap"><h1 class="page-title">페이지를 찾을 수 없습니다</h1><div class="prose" style="margin-top:20px"><p>주소가 바뀌었거나 잘못 입력되었습니다. 아래 계산기에서 원하는 항목을 찾아보세요.</p><ul>${tools
        .map((tool) => `<li><a href="${pagePath(tool)}">${tool.navLabel} 계산기</a></li>`)
        .join("")}<li><a href="/tracker/">정산 기록장</a></li></ul><p><a href="/">홈으로 이동</a></p></div></div>`
    },
    tools
  );
  await writeFile(path.join(dist, "404.html"), notFound, "utf8");

  console.log(report.join("\n"));
  if (problems.length) {
    console.error(`\nQUALITY GATE FAILED (${problems.length})`);
    for (const problem of problems) console.error(`- ${problem}`);
    process.exit(1);
  }
  console.log(`\nOK: ${pages.length} pages, ${tools.length} calculators, ${guides.length} guides`);
  console.log(`SITE_URL=${SITE.url}`);
  if (!process.env.SITE_URL) {
    console.log(
      "NOTE: SITE_URL not set. Building with the planned domain. Set SITE_URL at deploy time so canonical, sitemap and OG URLs match the live domain."
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
