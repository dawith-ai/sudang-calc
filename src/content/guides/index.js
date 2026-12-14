export const page = {
  kind: "page",
  slug: "guides",
  navLabel: "가이드",
  path: "/guides/",
  title: "가이드 | 수당·원천징수 계산 기준과 근거 | 수당계산소",
  description:
    "연장·야간·휴일수당 가산율, 209시간 계산법, 5인 미만 예외, 3.3%와 8.8% 차이, 주휴수당 15시간 기준, 프리랜서 종합소득세 환급과 퇴직금 평균임금을 정리한 가이드입니다.",
  h1: "가이드",
  body: `
<div class="wrap">
  <h1 class="page-title">가이드</h1>
  <p class="lead" style="color:var(--muted);font-size:17px;margin-top:8px">계산기가 어떤 법령과 공식을 쓰는지, 숫자가 왜 그렇게 나오는지 정리했습니다. 계산 전에 읽으면 결과를 더 정확하게 해석할 수 있습니다.</p>

  <div class="grid grid-2" style="margin-top:28px">
    <a class="card card-link" href="/guides/overtime-rates/">
      <span class="card-tag">가산수당</span>
      <h3>1.5배, 2배, 2.5배는 언제 붙나</h3>
      <p>연장·야간·휴일 가산율이 겹칠 때 어떻게 쌓이는지, 휴일 8시간 기준과 계산 예시를 정리했습니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
    <a class="card card-link" href="/guides/209-hours/">
      <span class="card-tag">통상임금</span>
      <h3>209시간은 어디서 나오나</h3>
      <p>주 40시간과 주휴 8시간, 4.345주를 곱해 209시간이 되는 과정과 226시간, 단시간 근로자 계산법입니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
    <a class="card card-link" href="/guides/five-or-more/">
      <span class="card-tag">적용 범위</span>
      <h3>5인 미만 사업장의 예외</h3>
      <p>가산수당과 연차는 빠지지만 주휴수당, 최저임금, 퇴직금은 적용됩니다. 상시 근로자 수 판단 기준도 함께 설명합니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
    <a class="card card-link" href="/guides/3-3-vs-8-8/">
      <span class="card-tag">원천징수</span>
      <h3>3.3%와 8.8%의 차이</h3>
      <p>사업소득과 기타소득, 필요경비 60%, 300만원 종합과세 기준과 종합소득세 정산을 비교합니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
    <a class="card card-link" href="/guides/weekly-holiday-15-hours/">
      <span class="card-tag">주휴수당</span>
      <h3>15시간 미만과 결근 주 산정</h3>
      <p>4주 평균으로 15시간을 따지는 방법, 결근·연차 사용·퇴사 주의 처리와 미지급 시 대응 순서를 정리했습니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
    <a class="card card-link" href="/guides/freelancer-tax-refund/">
      <span class="card-tag">종합소득세</span>
      <h3>3.3% 프리랜서 환급과 기한후신고</h3>
      <p>5월 신고에서 환급이 생기는 구조, 경비율과 공제, 기한을 놓쳤을 때의 기한후신고와 가산세 감면을 단계별로 설명합니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
    <a class="card card-link" href="/guides/severance-average-wage/">
      <span class="card-tag">퇴직금</span>
      <h3>퇴직금 평균임금 산입·제외</h3>
      <p>상여금과 연차수당을 3개월분으로 안분해 넣는 방법, 제외 기간과 통상임금 보증 규정을 계산 예시로 담았습니다.</p>
      <span class="card-more">읽어보기</span>
    </a>
  </div>

  <div class="prose" style="margin-top:44px">
    <h2>계산기의 공통 기준</h2>
    <p>수당계산소의 계산기는 다음 기준을 공통으로 씁니다. 기준이 바뀌면 각 페이지와 이 가이드를 함께 갱신합니다.</p>
    <ul>
      <li><strong>2026년 최저임금</strong>: 시간급 10,320원, 월 환산 2,156,880원(209시간 기준). 고용노동부 고시 제2025-47호.</li>
      <li><strong>월 소정근로시간</strong>: 주 40시간제 209시간, 주 44시간제 226시간. 단시간 근로자는 주 소정근로시간에 비례해 계산합니다.</li>
      <li><strong>가산율</strong>: 연장 1.5배, 야간 1.5배, 연장+야간 2배, 휴일 8시간 이내 1.5배, 초과 2배, 휴일 야간 2배 또는 2.5배.</li>
      <li><strong>원천징수</strong>: 사업소득 3.3%(소득세 3% + 지방소득세 0.3%), 기타소득 8.8%(필요경비 60% 기준).</li>
      <li><strong>소액부징수</strong>: 소득세가 1,000원 미만이면 징수하지 않습니다(소득세법 제86조).</li>
      <li><strong>정산 기록장</strong>: 계산 결과는 서버에 저장하지 않고, 이용자가 추가를 누를 때만 브라우저 localStorage에 최대 500건 보관합니다.</li>
    </ul>
    <h2>함께 보면 좋은 계산기</h2>
    <p>가이드를 읽은 뒤에는 <a href="/ordinary-wage/">통상임금 계산기</a>로 시급을 확인하고, <a href="/overtime/">야간·연장·휴일수당 계산기</a>, <a href="/annual-leave/">연차수당 계산기</a>, <a href="/weekly-holiday/">주휴수당 계산기</a> 순서로 계산해 보세요. 프리랜서라면 <a href="/freelance-3-3/">3.3% 원천징수 계산기</a>와 <a href="/other-income/">기타소득 원천징수 계산기</a>를 함께 비교하면 좋습니다.</p>
    <p>포괄임금 계약이라면 <a href="/calculators/comprehensive-wage/">포괄임금제 역산·분석기</a>로 기본급과 통상시급을 확인하고, 교대근무자는 <a href="/calculators/shift-allowance/">교대근무 야간수당 계산기</a>로 야간 중복 수당을 따로 계산하세요. 계산 결과는 <a href="/tracker/">정산 기록장</a>에 모아 월별로 비교할 수 있습니다.</p>
  </div>
</div>
`
};
