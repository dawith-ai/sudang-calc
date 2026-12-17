import { icon } from "../site/icons.js";

export const page = {
  kind: "home",
  slug: "",
  path: "/",
  title: "수당계산소 | 2026년 수당·원천징수 계산기",
  description:
    "통상임금, 연차수당, 야간·연장·휴일수당, 주휴수당과 프리랜서 3.3% 원천징수를 2026년 기준으로 계산합니다. 회원가입 없이 무료로, 입력값은 브라우저에서만 처리됩니다.",
  h1: "수당·원천징수 계산기",
  body: `
<section class="hero">
  <div class="wrap">
    <p class="eyebrow">2026년 법령 기준 · 최저임금 10,320원</p>
    <h1>수당·원천징수<br><span class="accent">계산기</span></h1>
    <p class="lead">통상임금과 연차수당, 야간·연장·휴일수당, 주휴수당, 프리랜서 3.3% 원천징수를 2026년 법령 기준으로 계산합니다. 회원가입 없이 무료로 쓰고, 입력한 금액은 브라우저 밖으로 나가지 않습니다.</p>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="/overtime/">야간·연장수당 계산하기${icon("arrow-right")}</a>
      <a class="btn btn-quiet btn-lg" href="/ordinary-wage/">통상임금부터 계산하기</a>
    </div>
    <ul class="hero-trust">
      <li>${icon("check")}회원가입 없음</li>
      <li>${icon("check")}입력값은 브라우저에서만</li>
      <li>${icon("check")}계산기 9종 모두 무료</li>
    </ul>
  </div>
</section>

<div class="wrap">
  <section class="section" id="tools">
    <div class="section-head section-head-center">
      <p class="kicker">계산기 9종과 정산 기록장</p>
      <h2>무엇을 계산할까요</h2>
      <p>급여명세서를 받았을 때, 프리랜서 계약을 할 때 바로 쓰는 계산기입니다. 계산식과 근거 조문은 각 페이지에 함께 적었습니다.</p>
    </div>

    <div class="grid grid-3 tool-grid">
      <a class="card card-link tool-card" id="sudang" href="/ordinary-wage/">
        <span class="card-icon">${icon("wallet")}</span>
        <span class="card-tag">수당·통상임금</span>
        <h3>통상임금 계산기</h3>
        <p>월 통상임금으로 통상시급과 1일 통상임금을 계산합니다. 모든 가산수당의 출발점입니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" href="/overtime/">
        <span class="card-icon">${icon("moon")}</span>
        <span class="card-tag">수당·통상임금</span>
        <h3>야간·연장·휴일수당</h3>
        <p>연장 1.5배, 야간 1.5배, 휴일 1.5배·2배와 중복 가산을 항목별로 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" href="/annual-leave/">
        <span class="card-icon">${icon("calendar-check")}</span>
        <span class="card-tag">수당·통상임금</span>
        <h3>연차수당 계산기</h3>
        <p>법정 연차일수와 미사용 일수를 확인하고 연차수당을 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" href="/weekly-holiday/">
        <span class="card-icon">${icon("calendar-days")}</span>
        <span class="card-tag">수당·통상임금</span>
        <h3>주휴수당 계산기</h3>
        <p>주 15시간 이상, 개근 조건을 확인하고 주휴수당과 월 환산액을 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" id="woncheon" href="/freelance-3-3/">
        <span class="card-icon">${icon("receipt")}</span>
        <span class="card-tag">원천징수·3.3%</span>
        <h3>3.3% 원천징수 계산기</h3>
        <p>계약금액에서 실지급액을 계산하고, 원하는 실지급액에서 계약금액을 역산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" href="/business-income/">
        <span class="card-icon">${icon("briefcase")}</span>
        <span class="card-tag">원천징수·3.3%</span>
        <h3>사업소득 원천징수</h3>
        <p>인적용역 사업소득의 건당 3.3%, 월 합계, 연 환산 실지급액을 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" href="/other-income/">
        <span class="card-icon">${icon("file-text")}</span>
        <span class="card-tag">원천징수·3.3%</span>
        <h3>기타소득 원천징수</h3>
        <p>원고료·강연료의 8.8%, 필요경비 80%의 4.4%, 필요경비 없는 22%를 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" id="shift" href="/calculators/comprehensive-wage/">
        <span class="card-icon">${icon("layers")}</span>
        <span class="card-tag">포괄임금·교대</span>
        <h3>포괄임금제 역산</h3>
        <p>계약 연봉과 고정연장시간으로 기본급, 고정연장수당, 실제 통상시급과 약정 초과 청구액을 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
      <a class="card card-link tool-card" href="/calculators/shift-allowance/">
        <span class="card-icon">${icon("refresh-cw")}</span>
        <span class="card-tag">포괄임금·교대</span>
        <h3>교대근무 야간수당</h3>
        <p>3조 2교대·4조 2교대 근무표의 야간 횟수로 야간가산 0.5배와 휴일 중복 수당을 계산합니다.</p>
        <span class="card-more">계산하기 ${icon("arrow-right")}</span>
      </a>
    </div>
  </section>

  <section class="section" id="toss">
    <div class="toss-band">
      <div class="toss-band-copy">
        <p class="kicker">토스 앱에서도</p>
        <h2>연말정산 환급액은<br>토스에서 계산하세요</h2>
        <p>토스 앱 안에서 여는 무료 미니앱 “연말정산 계산소”입니다. 3.3% 원천징수 실지급액, 연말정산 환급액, 주휴수당과 가산수당을 한 화면에서 계산하고, 결과는 기기 안에만 저장됩니다.</p>
      </div>
      <div class="toss-band-action">
        <a class="btn btn-primary btn-lg" href="https://minion.toss.im/zOSZJpA" target="_blank" rel="noopener noreferrer">토스에서 열기${icon("arrow-up-right")}</a>
        <p class="toss-band-note">토스 앱이 설치된 휴대폰에서 누르면 미니앱이 바로 열립니다.</p>
      </div>
    </div>
  </section>

  <section class="section" id="tracker">
    <div class="promo-dark">
      <div class="promo-copy">
        <p class="kicker kicker-light">정산 기록장</p>
        <h2>계산한 수당을<br>월별로 모아 두세요</h2>
        <p>계산기 결과를 “이번 달 정산 기록장에 추가”로 남기면 월별 수당 합계와 프리랜서 세후 합계를 한 화면에서 봅니다. 기록은 서버가 아니라 내 브라우저에만 저장되고, CSV로 내려받아 엑셀에서 정리할 수 있습니다.</p>
      </div>
      <a class="btn btn-light btn-lg" href="/tracker/">정산 기록장 열기${icon("arrow-right")}</a>
    </div>
  </section>

  <section class="section">
    <div class="section-head section-head-center">
      <p class="kicker">기준값</p>
      <h2>2026년 기준 숫자</h2>
      <p>계산기의 기준이 되는 값입니다. 최저임금은 고용노동부 고시를 따랐습니다.</p>
    </div>
    <dl class="mini-facts">
      <div class="fact"><dt>2026년 최저임금</dt><dd>10,320<small>원/시간</small></dd></div>
      <div class="fact"><dt>월 환산액(209시간)</dt><dd>2,156,880<small>원</small></dd></div>
      <div class="fact"><dt>주 40시간제 월 소정근로</dt><dd>209<small>시간</small></dd></div>
    </dl>
  </section>

  <section class="section">
    <div class="section-head section-head-center">
      <p class="kicker">편집 원칙</p>
      <h2>이 사이트가 계산하는 방식</h2>
      <p>숫자를 크게 보여주는 데서 끝내지 않고, 근거와 한계를 함께 적습니다.</p>
    </div>
    <div class="grid grid-3 feature-grid">
      <div class="card feature-card">
        <span class="card-icon">${icon("scale")}</span>
        <h3>법령과 국세청 기준</h3>
        <p>근로기준법 제55조·제56조·제60조, 최저임금법, 소득세법 제129조와 국세청 안내를 기준으로 계산합니다. 각 계산기 아래에 근거 조문과 계산 공식을 적었습니다.</p>
      </div>
      <div class="card feature-card">
        <span class="card-icon">${icon("shield-check")}</span>
        <h3>브라우저에서만 계산</h3>
        <p>입력한 금액과 근로시간은 서버로 전송되지 않습니다. 화면 안에서 자바스크립트로 계산하고, “정산 기록장에 추가”를 눌렀을 때만 내 브라우저에 저장합니다.</p>
      </div>
      <div class="card feature-card">
        <span class="card-icon">${icon("calendar-clock")}</span>
        <h3>2026년 기준 표기</h3>
        <p>최저임금과 세율은 매년 바뀝니다. 모든 계산기와 가이드에 기준일을 표시하고, 법령이 바뀌면 페이지를 갱신합니다.</p>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section-head section-head-center">
      <p class="kicker">읽을거리</p>
      <h2>계산 전에 읽으면 좋은 가이드</h2>
      <p>왜 1.5배인지, 209시간이 어디서 나오는지 정리했습니다.</p>
    </div>
    <div class="grid grid-2 guide-grid">
      <a class="card card-link guide-card" href="/guides/overtime-rates/">
        <span class="guide-num">01</span>
        <div>
          <span class="card-tag">가산수당</span>
          <h3>1.5배, 2배, 2.5배는 언제 붙나</h3>
          <p>연장·야간·휴일이 겹칠 때 가산이 어떻게 쌓이는지 계산 예시로 설명합니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
      <a class="card card-link guide-card" href="/guides/209-hours/">
        <span class="guide-num">02</span>
        <div>
          <span class="card-tag">통상임금</span>
          <h3>209시간은 어디서 나오나</h3>
          <p>주 40시간과 주휴 8시간, 4.345주를 곱해 209시간이 되는 과정을 풀어 썼습니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
      <a class="card card-link guide-card" href="/guides/five-or-more/">
        <span class="guide-num">03</span>
        <div>
          <span class="card-tag">적용 범위</span>
          <h3>5인 미만 사업장의 예외</h3>
          <p>가산수당은 적용되지 않아도 주휴수당과 최저임금은 적용됩니다. 무엇이 다른지 정리했습니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
      <a class="card card-link guide-card" href="/guides/3-3-vs-8-8/">
        <span class="guide-num">04</span>
        <div>
          <span class="card-tag">원천징수</span>
          <h3>3.3%와 8.8%의 차이</h3>
          <p>사업소득과 기타소득, 필요경비, 종합소득세 정산까지 한 번에 비교합니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
      <a class="card card-link guide-card" href="/guides/weekly-holiday-15-hours/">
        <span class="guide-num">05</span>
        <div>
          <span class="card-tag">주휴수당</span>
          <h3>15시간 미만과 결근 주 산정</h3>
          <p>주 15시간 경계, 4주 평균 판단, 결근과 연차 사용 주의 처리를 표로 정리했습니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
      <a class="card card-link guide-card" href="/guides/freelancer-tax-refund/">
        <span class="guide-num">06</span>
        <div>
          <span class="card-tag">종합소득세</span>
          <h3>3.3% 프리랜서 환급 받기</h3>
          <p>5월 신고로 돌려받는 구조와 기한후신고, 무신고가산세 감면까지 단계별로 설명합니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
      <a class="card card-link guide-card" href="/guides/severance-average-wage/">
        <span class="guide-num">07</span>
        <div>
          <span class="card-tag">퇴직금</span>
          <h3>평균임금 산입·제외 항목</h3>
          <p>상여금과 연차수당을 안분해 넣는 방법과 제외 기간, 통상임금 보증 규정을 계산 예시로 담았습니다.</p>
        </div>
        <span class="card-more">${icon("arrow-up-right")}</span>
      </a>
    </div>
  </section>
</div>
`,
  faq: [
    {
      q: "계산 결과를 급여 정산에 그대로 써도 되나요?",
      a: "<p>참고값으로만 쓰세요. 실제 급여는 취업규칙, 단체협약, 수당의 성격, 근무 기록에 따라 달라집니다. 계산 결과가 회사 급여명세서와 다르면 근거를 함께 확인하고 담당자에게 문의하는 것이 좋습니다.</p>"
    },
    {
      q: "회원가입이나 결제가 필요한가요?",
      a: "<p>아니요. 모든 계산기는 로그인 없이 무료로 쓸 수 있고, 결과를 저장하거나 결제를 요구하지 않습니다.</p>"
    },
    {
      q: "입력한 금액이 서버에 저장되나요?",
      a: "<p>서버에는 저장되지 않습니다. 모든 계산은 브라우저에서 자바스크립트로 처리되고, 입력값을 서버로 보내지 않습니다. 계산 결과를 정산 기록장에 추가하면 내 브라우저 localStorage에만 남고, 기록장에서 직접 삭제할 수 있습니다.</p>"
    },
    {
      q: "2026년 기준은 언제까지 유효한가요?",
      a: "<p>최저임금은 2026년 12월 31일까지, 세율은 관련 법령이 바뀔 때까지 유효합니다. 2027년 최저임금이 고시되면 페이지를 갱신합니다. 각 페이지의 기준일을 확인하세요.</p>"
    },
    {
      q: "어떤 계산기부터 쓰면 좋나요?",
      a: "<p>급여명세서를 확인한다면 통상임금 계산기로 시급을 먼저 구한 뒤 야간·연장·휴일수당과 연차수당을 계산하세요. 프리랜서라면 3.3% 원천징수 계산기에서 실지급액을 확인하면 됩니다.</p>"
    }
  ]
};
