# 수당계산소 (sudang-calc)

수당·통상임금과 원천징수를 계산하는 정적 웹 도구입니다. 서버 없이 브라우저에서만 계산하고, 빌드 결과물은 HTML·CSS·JS 정적 파일입니다.

- 사이트 이름: 수당계산소
- 기본 도메인 설정: `https://sudangcalc.com` (구매 전, `SITE_URL` 환경변수로 교체 가능)
- 기준일: 2026-12-21, 2026년 최저임금 10,320원 반영

## 계산기

| 경로 | 내용 |
| --- | --- |
| `/ordinary-wage/` | 통상임금·통상시급·1일 통상임금 (209시간, 최저임금 비교) |
| `/overtime/` | 연장·야간·휴일 가산수당 (1.5배, 2배, 2.5배, 5인 미만 예외) |
| `/annual-leave/` | 법정 연차일수와 미사용 연차수당 |
| `/weekly-holiday/` | 주휴수당 (주 15시간, 개근, 비례 계산) |
| `/freelance-3-3/` | 3.3% 원천징수, 실지급액↔계약금액 역산 |
| `/business-income/` | 사업소득 3.3%, 건당·월·연 합계 |
| `/other-income/` | 기타소득 8.8%·4.4%·22% (필요경비율별) |
| `/calculators/comprehensive-wage/` | 포괄임금제 역산 (연봉·고정연장시간 → 기본급·고정연장수당·통상시급, 약정 초과 청구액) |
| `/calculators/shift-allowance/` | 교대근무 야간수당 (3조·4조 2교대, 야간 0.5배, 휴일 중복 2배·2.5배) |
| `/tracker/` | 정산 기록장 (월별 필터, 수당·프리랜서 합계, 건별 삭제, CSV, 인쇄) |

## 가이드

| 경로 | 내용 |
| --- | --- |
| `/guides/overtime-rates/` | 가산수당 1.5배·2배·2.5배 구조, 야간 시간 계산, 공휴일과 주휴일 |
| `/guides/209-hours/` | 209시간·226시간·단시간 환산과 근무시간별 최저임금 월급 기준 |
| `/guides/five-or-more/` | 5인 미만 예외, 상시 근로자 수 연인원 산정 |
| `/guides/3-3-vs-8-8/` | 사업소득과 기타소득 비교, 세전·세후 계약금액 |
| `/guides/weekly-holiday-15-hours/` | 주휴수당 15시간 경계, 4주 평균, 결근·퇴사 주 처리 |
| `/guides/freelancer-tax-refund/` | 3.3% 프리랜서 종합소득세 환급, 기한후신고와 가산세 감면 |
| `/guides/severance-average-wage/` | 퇴직금 평균임금 산입·제외, 상여금·연차수당 안분, 지연이자 |

가이드 7편(`/guides/`), 소개·문의·개인정보처리방침·이용약관, `robots.txt`, `sitemap.xml`, 루트 `ads.txt`를 포함합니다.

## 체류·재방문 기능 (서버 없음)

- **정산 기록장**: 야간·연장·휴일수당, 주휴수당, 3.3% 원천징수, 포괄임금제, 교대근무 계산기 결과 화면의 "이번 달 정산 기록장에 추가" 버튼으로 `localStorage`(키 `sudangcalc.tracker.v1`)에 최대 500건을 저장합니다. 서버로 전송하지 않습니다.
- **요약 복사**: `navigator.clipboard`로 카톡·메일 붙여넣기용 텍스트를 만들고, 실패하면 textarea + `execCommand`로 대체합니다.
- **정산 명세서·청구서 인쇄**: `@media print` 전용 `#ot-print-sheet`, `#fr-print-sheet` 뷰를 `window.print()`로 출력합니다. `body.print-ready`가 인쇄 중에만 화면 요소를 숨깁니다.
- **명세서 오차 검증**: 야간·연장·휴일 계산기에서 법정 계산액과 명세서 금액을 비교해 미지급 의심(1,000원 초과 부족) / 정상(±1,000원) / 초과 지급으로 판정합니다.

## 구조

```
site.config.js            사이트 이름, 도메인, AdSense 게시자 ID, 최저임금
src/lib/calc/*.js         계산 로직 (브라우저와 테스트가 같은 파일을 씀)
src/lib/calc/tracker.js   기록장 데이터 정리·집계·CSV (순수 함수)
src/ui/app.js             계산기 폼과 결과 렌더링, 기록장 화면, 복사·인쇄 (빌드 시 lib/calc와 단일 번들로 묶음)
src/content/              페이지별 본문·FAQ·가이드 (JS 문자열), review.js(페이지별 공식 근거·검수 메모)
src/site/layout.js        공통 레이아웃, 메타태그, JSON-LD
src/site/icons.js         Lucide 아이콘 SVG (lucide-static v0.469.0, ISC)
src/styles/main.css       스타일 (화면 + 인쇄용 시트)
scripts/build.mjs         정적 사이트 생성 + 품질 게이트
scripts/preview.mjs       로컬 프리뷰 서버
scripts/verify_ui.py      1차 브라우저 검증
scripts/verify_v2.py      기록장·복사·인쇄·신규 계산기 포함 브라우저 전수 검증
scripts/review_shots.py   데스크톱(1440x900)·모바일(390x844) 화면 점검 스크린샷
tests/calc.test.mjs       계산 테스트 (node:test)
```

## 디자인

- 본문 폰트는 Pretendard Variable(jsDelivr 웹폰트)이고, 시스템 폰트로 안전하게 폴백합니다.
- 아이콘은 Lucide(ISC) SVG를 `src/site/icons.js`에 인라인해 씁니다. 아이콘을 추가할 때는 같은 24x24 stroke 규격으로 넣습니다.
- 색은 따뜻한 종이색 배경(`#f3efe9`), 잉크(`#171410`), 테라코타 포인트(`#a4501f`) 세 축으로만 씁니다. 새 색을 늘리지 마세요.
- 콘텐츠 축은 1160px 컨테이너 하나로 통일하고, 글은 720px 이하로 끊어 읽기 폭을 지킵니다.

## 명령

```bash
npm test          # 계산 테스트
npm run build     # dist/ 생성 (품질 게이트 포함)
npm run preview   # dist/ 로컬 프리뷰 (http://127.0.0.1:4173)
npm run verify    # 테스트 + 빌드
python3 scripts/verify_v2.py   # Playwright 브라우저 전수 검증 (기록장·복사·인쇄 포함)
```

빌드 품질 게이트는 다음을 확인하고, 하나라도 어기면 실패합니다.

- 도구 페이지마다 가이드 본문 1,800자 이상(공백 포함), 공백 제외 1,400자 이상
- 도구·가이드 페이지마다 FAQ 5문항 이상, 실무 예시 표 1개 이상
- title 70자 이하, meta description 60~170자
- em dash(—)와 en dash(–) 미사용
- HTML 구조와 JSON-LD 파싱

## 배포 (0원 정적 호스팅)

### Cloudflare Pages (권장)

1. Cloudflare 대시보드 > Workers & Pages > Create > Pages > Connect to Git
2. 저장소 `dawith-ai/sudang-calc` 선택 (비공개 저장소도 연결 가능)
3. Build command `npm run build`, Build output directory `dist`
4. 환경변수 `SITE_URL`에 최종 도메인을 넣는다. 예: `https://sudangcalc.com`
5. 도메인 구매 후 Pages > Custom domains에서 연결하면 SSL은 자동 발급된다.
6. **Cloudflare Email Address Obfuscation은 꺼 둔다** (Security > Settings > Client side abuse). 이 기능이 켜져 있으면 Cloudflare가 `mailto:` 링크를 `/cdn-cgi/l/email-protection#...`로 바꿔 넣는데, Pages는 그 경로를 서빙하지 않아 `Email Protection | Cloudflare` 404 페이지가 뜨고 Google Search Console이 "찾을 수 없음(404)"으로 보고한다. 2026-12-15에 이 원인으로 GSC 404 알림이 와서 기능을 끄고 `robots.txt`에 `Disallow: /cdn-cgi/`를 넣었다.

### Vercel

`vercel.json` 없이도 Framework Preset을 `Other`, Build Command `npm run build`, Output Directory `dist`로 지정하면 됩니다. `SITE_URL` 환경변수를 같은 방식으로 넣습니다.

### GitHub Pages

비공개 저장소에서 GitHub Pages를 쓰려면 유료 플랜이 필요합니다. 공개 저장소로 전환하면 `.github/workflows/ci.yml`의 빌드 결과를 Pages로 배포할 수 있습니다. 사이트를 공개하는 결정이므로 소유자 승인 후 진행하세요.

## 도메인을 바꿀 때

```bash
SITE_URL=https://sudangnote.com npm run build
```

canonical, OG URL, sitemap, robots의 주소가 모두 `SITE_URL`을 따릅니다. 배포 환경변수도 함께 바꿔야 합니다.

> 기본값 `https://sudangcalc.com`은 아직 구매하지 않은 계획 도메인입니다. 도메인 없이 Pages 임시 주소(`*.pages.dev`)로 먼저 배포하면 canonical이 소유하지 않은 주소를 가리키므로, 배포할 때는 반드시 실제 주소를 `SITE_URL`로 넣으세요. 빌드 로그에도 같은 안내가 출력됩니다.

## AdSense

- 루트 `ads.txt`: `google.com, pub-1665352834716057, DIRECT, f08c47fec0942fa0`
- 모든 페이지에 `<meta name="google-adsense-account">` 포함
- 계정 승인 후 광고 단위를 넣을 때는 `src/site/layout.js`의 `<head>`에 AdSense 스크립트를 추가하고, 광고를 넣을 자리에 `ins` 태그를 배치합니다. 승인 전에는 스크립트를 넣지 않습니다.

## 브랜드 CI(로고)

DaWith CI 원본(`src/assets/dawith-ci-source.jpg`)에서 사이트 로고·파비콘·OG 이미지를 만듭니다.

```bash
python3 scripts/make-brand-assets.py   # PIL 필요
```

- `dawith-ci.png` (512px, 헤더·푸터 브랜드 / 둥근 모서리 타일)
- `favicon-32.png` · `favicon-192.png` · `apple-touch-icon.png` (채도 보정한 아이콘)
- `og.png` (1200x630, 종이 톤 배경 + CI 타일)

원본을 바꾸면 스크립트만 다시 돌리면 됩니다. 헤더·푸터 마크는 `src/site/layout.js`, 스타일은 `src/styles/main.css`의 `.brand-mark`·`.footer-mark`입니다.

## 매년 갱신할 값

1. `site.config.js`: `minimumWage2026`, `minimumWage2026Monthly`, `updated`
2. `src/lib/calc/ordinary-wage.js`: `MINIMUM_WAGE_2026` 상수
3. 최저임금 관련 문구가 들어간 페이지: 홈, 통상임금, 주휴수당, 가이드 209시간
4. 세율 개정 시 `src/lib/calc/withholding.js`

갱신 후 `npm run verify`로 테스트와 품질 게이트를 다시 통과시킵니다.

## 면책

계산 결과는 참고값이며 노무·세무 자문이 아닙니다. 사이트의 모든 도구 페이지와 가이드에 이 내용을 표시합니다.
