import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SITE } from "../../site.config.js";
import { REVIEW } from "../content/review.js";
import { esc, stripTags } from "./html.js";
import { icon } from "./icons.js";

// 자산 URL에 붙는 버전. 파일 내용이 바뀔 때마다 값이 달라져 브라우저 캐시를 비운다.
const assetVersion = (() => {
  const base = SITE.updated.replace(/-/g, "");
  try {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const hash = createHash("sha1");
    for (const rel of [
      "../styles/main.css",
      "../ui/app.js",
      "../assets/dawith-ci.png",
      "icons.js",
      "layout.js"
    ]) {
      hash.update(readFileSync(path.join(here, rel)));
    }
    return `${base}-${hash.digest("hex").slice(0, 8)}`;
  } catch {
    return base;
  }
})();

const TOOL_ICONS = {
  "ordinary-wage": "wallet",
  "annual-leave": "calendar-check",
  overtime: "moon",
  "weekly-holiday": "calendar-days",
  "freelance-3-3": "receipt",
  "business-income": "briefcase",
  "other-income": "file-text",
  "comprehensive-wage": "layers",
  "shift-allowance": "refresh-cw",
  tracker: "notebook-pen"
};

const TOOL_NAV = [
  ["ordinary-wage", "통상임금"],
  ["annual-leave", "연차수당"],
  ["overtime", "야간·연장·휴일"],
  ["weekly-holiday", "주휴수당"],
  ["freelance-3-3", "3.3% 원천징수"],
  ["business-income", "사업소득"],
  ["other-income", "기타소득"],
  ["comprehensive-wage", "포괄임금제", "/calculators/comprehensive-wage/"],
  ["shift-allowance", "교대·야간", "/calculators/shift-allowance/"]
];

const toolHref = (slug, path) => path || `/${slug}/`;

const GUIDE_NAV = [
  ["overtime-rates", "가산수당 1.5배·2배 계산 구조"],
  ["209-hours", "209시간은 어디서 나오나"],
  ["five-or-more", "5인 미만 사업장 예외"],
  ["3-3-vs-8-8", "3.3%와 8.8%의 차이"],
  ["weekly-holiday-15-hours", "주휴수당 15시간·결근 기준"],
  ["freelancer-tax-refund", "3.3% 종합소득세 환급"],
  ["severance-average-wage", "퇴직금 평균임금 산입·제외"]
];

function header(active = "") {
  const toolLinks = TOOL_NAV.map(
    ([slug, label, path]) =>
      `<li><a href="${toolHref(slug, path)}"${active === slug ? ' aria-current="page"' : ""}>${label}</a></li>`
  ).join("");

  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="${SITE.name} 홈">
      <img class="brand-mark" src="/assets/dawith-ci.png?v=${assetVersion}" alt="" width="34" height="34" decoding="async">
      <span class="brand-text">${SITE.name}<small>수당·원천징수 계산기</small></span>
    </a>
    <nav class="site-nav" aria-label="주요 메뉴">
      <details class="nav-drop">
        <summary>계산기</summary>
        <ul>${toolLinks}<li class="nav-drop-tracker"><a href="/tracker/"${active === "tracker" ? ' aria-current="page"' : ""}>정산 기록장</a></li></ul>
      </details>
      <a class="nav-tracker" href="/tracker/"${active === "tracker" ? ' aria-current="page"' : ""}>정산 기록장</a>
      <a href="/guides/"${active === "guides" ? ' aria-current="page"' : ""}>가이드</a>
      <a href="/about/"${active === "about" ? ' aria-current="page"' : ""}>소개</a>
    </nav>
  </div>
</header>`;
}

function footer() {
  const toolLinks = TOOL_NAV.map(
    ([slug, label, path]) => `<li><a href="${toolHref(slug, path)}">${label}</a></li>`
  ).join("");
  const guideLinks = GUIDE_NAV.map(
    ([slug, label]) => `<li><a href="/guides/${slug}/">${label}</a></li>`
  ).join("");

  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <p class="footer-name"><img class="footer-mark" src="/assets/dawith-ci.png?v=${assetVersion}" alt="" width="28" height="28" decoding="async">${SITE.name}</p>
      <p class="footer-desc">통상임금과 원천징수를 2026년 기준 법령으로 계산합니다. 회원가입 없이, 입력값은 브라우저 밖으로 나가지 않습니다.</p>
    </div>
    <div>
      <p class="footer-title">계산기</p>
      <ul>${toolLinks}</ul>
    </div>
    <div>
      <p class="footer-title">가이드</p>
      <ul>${guideLinks}</ul>
    </div>
    <div>
      <p class="footer-title">사이트</p>
      <ul>
        <li><a href="/tracker/">정산 기록장</a></li>
        <li><a href="/about/">소개</a></li>
        <li><a href="/contact/">문의</a></li>
        <li><a href="/privacy/">개인정보처리방침</a></li>
        <li><a href="/terms/">이용약관</a></li>
        <li><a href="/about/#policy">편집·검수 정책</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>${SITE.name}는 법령과 국세청 기준을 정리해 계산하는 참고 도구입니다. 계산 결과는 노무·세무 자문이 아니며, 실제 급여·세무 처리는 사업장 규정과 전문가 확인을 거쳐야 합니다.</p>
    <p>© 2026 ${SITE.name}. 최종 기준일 ${SITE.updated}.</p>
  </div>
</footer>`;
}

function breadcrumb(items) {
  if (!items?.length) return "";
  const parts = items
    .map((item, index) =>
      index === items.length - 1
        ? `<li aria-current="page">${esc(item.name)}</li>`
        : `<li><a href="${item.href}">${esc(item.name)}</a></li>`
    )
    .join("");
  return `<nav class="breadcrumb" aria-label="현재 위치"><div class="wrap"><ol>${parts}</ol></div></nav>`;
}

function faqBlock(faq = []) {
  if (!faq.length) return "";
  const items = faq
    .map(
      ({ q, a }) =>
        `<details class="faq-item"><summary>${esc(q)}</summary><div class="faq-answer">${a}</div></details>`
    )
    .join("");
  return `<div class="wrap"><section class="section section-faq" id="faq">
    <div class="section-head">
      <h2>자주 묻는 질문</h2>
      <p>계산하면서 가장 많이 나오는 질문 ${faq.length}개를 정리했습니다.</p>
    </div>
    ${items}
  </section></div>`;
}

function relatedBlock(related = [], allTools = []) {
  if (!related.length) return "";
  const bySlug = new Map(allTools.map((tool) => [tool.slug, tool]));
  const cards = related
    .map((slug) => bySlug.get(slug))
    .filter(Boolean)
    .map(
      (tool) => `<a class="card card-link tool-card" href="${pagePath(tool)}">
        <span class="card-icon">${icon(TOOL_ICONS[tool.slug] || "calculator")}</span>
        <span class="card-tag">${esc(tool.category)}</span>
        <h3>${esc(tool.navLabel)} 계산기</h3>
        <p>${esc(tool.summary)}</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>`
    )
    .join("");
  return `<div class="wrap"><section class="section related">
    <div class="section-head"><h2>함께 쓰는 계산기</h2></div>
    <div class="grid grid-3">${cards}</div>
  </section></div>`;
}

export function disclaimer() {
  return `<aside class="disclaimer">
    <strong>참고용 안내</strong>
    <p>이 계산 결과는 근로기준법, 최저임금법, 소득세법과 국세청 안내를 기준으로 한 참고값입니다. 노무·세무 자문이 아니며 법적 효력이 없습니다. 실제 수당과 원천징수액은 취업규칙, 단체협약, 사업장 관행, 지급 항목의 성격에 따라 달라질 수 있으므로 급여 담당자나 노무사·세무사에게 확인하세요. 기준일: ${SITE.updated}.</p>
  </aside>`;
}

function sourcesBlock(page) {
  const review = REVIEW[page.slug];
  if (!review?.sources?.length) return "";
  const items = review.sources
    .map(
      (source) => `<li>
        <a href="${source.url}" target="_blank" rel="noopener noreferrer">${esc(source.org)} · ${esc(source.title)}</a>
        <span>${esc(source.note)}</span>
      </li>`
    )
    .join("\n      ");
  return `<div class="wrap"><section class="section sources-section" id="sources" aria-labelledby="sources-title">
    <div class="section-head">
      <h2 id="sources-title">이 페이지의 근거 자료</h2>
      <p>계산식과 기준값을 확인할 때 대조한 공식 자료입니다. 원문은 각 기관 사이트에서 볼 수 있습니다.</p>
    </div>
    <div class="review-card">
      <ul class="source-list">
      ${items}
      </ul>
      <div class="review-meta">
        <p class="review-line"><strong>검수 기준일</strong> ${SITE.updated} · <strong>다음 정기 검수</strong> ${SITE.nextReview}</p>
        <p class="review-note">${esc(review.reviewNote)}</p>
        <p class="review-link">운영·검수 방식과 업데이트 이력은 <a href="/about/#policy">소개 페이지의 편집·검수 정책</a>에 있습니다. 계산이 틀렸다고 생각되면 <a href="/contact/">문의</a>로 알려 주세요.</p>
      </div>
    </div>
  </section></div>`;
}

function jsonLd(page, breadcrumbItems) {
  const graph = [];
  const url = SITE.url + pagePath(page);

  graph.push({
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    email: SITE.email,
    publishingPrinciples: `${SITE.url}/about/#policy`,
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE.email,
      contactType: "고객 문의",
      availableLanguage: ["ko"]
    }
  });

  if (page.kind === "home") {
    graph.push({
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "ko",
      publisher: { "@id": `${SITE.url}/#organization` }
    });
  }

  if (page.kind === "tool") {
    graph.push({
      "@type": "WebApplication",
      name: page.h1,
      url,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      browserRequirements: "자바스크립트가 켜진 최신 브라우저",
      inLanguage: "ko",
      description: page.description,
      dateModified: SITE.updated,
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
      publisher: { "@id": `${SITE.url}/#organization` }
    });
  }

  if (page.kind === "guide") {
    graph.push({
      "@type": "Article",
      headline: page.h1,
      description: page.description,
      inLanguage: "ko",
      mainEntityOfPage: url,
      datePublished: "2026-12-11",
      dateModified: SITE.updated,
      isAccessibleForFree: true,
      author: { "@type": "Organization", name: SITE.name, url: SITE.url },
      reviewedBy: { "@id": `${SITE.url}/#organization` },
      publisher: { "@id": `${SITE.url}/#organization` }
    });
  }

  if (page.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: page.faq.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: stripTags(a) }
      }))
    });
  }

  if (breadcrumbItems?.length) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: SITE.url + item.href
      }))
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
    /<\/script/gi,
    "<\\/script"
  );
}

export function pagePath(page) {
  if (page.path) return page.path;
  if (page.kind === "guide") return `/guides/${page.slug}/`;
  return `/${page.slug}/`;
}

export function renderPage(page, allTools = []) {
  const isHome = page.kind === "home";
  const path = pagePath(page);
  const canonical = SITE.url + path;
  const title = isHome ? `${SITE.name} | 2026년 수당·원천징수 계산기` : page.title;
  const description = page.description || SITE.description;
  const crumbs =
    page.breadcrumb ||
    (isHome
      ? []
      : page.kind === "tool"
        ? [
            { name: "홈", href: "/" },
            { name: page.category, href: page.categoryHref || "/#tools" },
            { name: page.navLabel || page.h1, href: path }
          ]
        : page.kind === "guide"
          ? [
              { name: "홈", href: "/" },
              { name: "가이드", href: "/guides/" },
              { name: page.navLabel || page.h1, href: path }
            ]
          : [
              { name: "홈", href: "/" },
              { name: page.navLabel || page.h1, href: path }
            ]);

  const articleClass = page.kind === "guide" ? " article-page" : "";

  // 도구·가이드 페이지의 머리말에 작은 분류 라벨을 붙인다.
  let body = page.body;
  if (page.kind === "tool" && page.category) {
    body = body.replace(
      /(<section class="tool-hero">\s*<div class="wrap">)/,
      `$1\n    <p class="eyebrow">${esc(page.category)}</p>`
    );
  }
  if (page.kind === "guide") {
    body = body.replace(
      /(<div class="wrap">\s*)<h1 class="page-title">/,
      `$1<p class="eyebrow">가이드</p>\n  <h1 class="page-title">`
    );
  }
  // 기준일을 전 페이지에서 하나의 값으로 맞춘다.
  if (page.kind === "guide") {
    body = body.replace(/최종 수정 \d{4}-\d{2}-\d{2}/g, `최종 검수 ${SITE.updated}`);
  } else {
    body = body.replace(/최종 수정 \d{4}-\d{2}-\d{2}/g, `최종 수정 ${SITE.updated}`);
  }
  if (page.kind === "tool") {
    body = body.replace(
      /(<div class="meta-line">)([\s\S]*?)(<\/div>)/,
      (match, open, inner, close) =>
        /최종 검수/.test(inner) ? match : `${open}${inner.trim()}<span>최종 검수 ${SITE.updated}</span>${close}`
    );
  }
  const sources = page.kind === "tool" || page.kind === "guide" ? sourcesBlock(page) : "";

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${page.noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}">
<meta name="theme-color" content="#f3efe9">
<meta name="google-adsense-account" content="${SITE.adsenseClient}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}" crossorigin="anonymous"></script>
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="DaWith CI 로고와 ${esc(SITE.name)}, 2026년 수당·원천징수 계산기">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://pagead2.googlesyndication.com" crossorigin>
<link rel="preload" as="script" href="/assets/ui/app.js?v=${assetVersion}">
<link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/assets/favicon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=${assetVersion}">
<link rel="stylesheet" href="/assets/main.css?v=${assetVersion}">
<script type="application/ld+json">${jsonLd(page, crumbs)}</script>
</head>
<body>
<a class="skip-link" href="#main">본문으로 바로가기</a>
${header(isHome ? "" : page.slug)}
<noscript><div class="wrap"><p class="noscript-note">계산기를 사용하려면 브라우저에서 자바스크립트를 켜 주세요. 계산 공식과 예시는 본문에 그대로 적혀 있습니다.</p></div></noscript>
${breadcrumb(crumbs)}
<main id="main" class="${isHome ? "home" : "page"}${articleClass}">
${body}
${faqBlock(page.faq)}
${sources}
${page.kind === "tool" || page.kind === "guide" ? `<div class="wrap">${disclaimer()}</div>` : ""}
${relatedBlock(page.related, allTools)}
</main>
${footer()}
${page.kind === "tool" ? `<div class="mini-result" id="mini-result" hidden>
  <span class="mini-result-label" data-mini-label>계산 결과</span>
  <strong data-mini-value>0원</strong>
  <button type="button" class="mini-result-jump" data-mini-jump>내역 보기</button>
</div>` : ""}
<script defer src="/assets/ui/app.js?v=${assetVersion}"></script>
</body>
</html>
`;
}
