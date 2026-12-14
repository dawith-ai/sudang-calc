export const page = {
  kind: "tool",
  slug: "freelance-3-3",
  category: "원천징수·3.3%",
  categoryHref: "/#woncheon",
  navLabel: "3.3% 원천징수",
  summary: "계약금액에서 3.3%를 뗀 실지급액과 실지급액에서 계약금액을 역산합니다.",
  title: "3.3% 원천징수 계산기 | 프리랜서 실지급액·계약금액 역산",
  description:
    "프리랜서 계약금액에서 소득세 3%와 지방소득세 0.3%를 뗀 실지급액을 계산하고, 실지급액에서 계약금액을 역산합니다. 소액부징수와 종합소득세 정산까지 정리했습니다.",
  keywords: ["3.3 계산기", "3.3% 원천징수", "프리랜서 세금", "원천징수 계산기", "3.3프로 계산"],
  h1: "3.3% 원천징수 계산기",
  lead:
    "계약금액에서 3.3%를 뗀 실지급액을 계산하고, 받고 싶은 실지급액에서 계약금액을 역산합니다. 소득세 3%와 지방소득세 0.3%를 나눠 보여줍니다.",
  body: `
<section class="tool-hero">
  <div class="wrap">
    <h1>3.3% 원천징수 계산기</h1>
    <p class="lead">계약금액에서 3.3%를 뗀 실지급액을 계산하고, 받고 싶은 실지급액에서 계약금액을 역산합니다. 소득세 3%와 지방소득세 0.3%를 나눠 보여줍니다.</p>
    <div class="meta-line">
      <span>2026년 기준</span>
      <span>소득세법 제129조</span>
      <span>실지급액 역산 지원</span>
    </div>
  </div>
</section>
<div class="wrap">
  <section class="calc" aria-labelledby="calc-title">
    <div class="calc-head">
      <div>
        <h2 id="calc-title">3.3% 원천징수 계산</h2>
        <p>세전 금액으로 실지급액을, 세후 금액으로 계약금액을 계산합니다.</p>
      </div>
      <span class="badge">무료 · 회원가입 없음</span>
    </div>
    <div class="calc-body">
      <form class="calc-form" data-calc="freelance" data-result="fr-result">
        <div class="field full">
          <label>계산 방향</label>
          <div class="segmented" role="group" aria-label="계산 방향">
            <label><input type="radio" name="mode" value="gross" checked><span>계약금액 → 실지급액</span></label>
            <label><input type="radio" name="mode" value="reverse"><span>실지급액 → 계약금액</span></label>
          </div>
        </div>
        <div class="field full" style="margin-top:16px">
          <label for="fr-amount" id="freelance-amount-label">계약금액(세전)</label>
          <div class="input-unit">
            <input id="fr-amount" name="amount" type="text" inputmode="numeric" data-money value="3,300,000" autocomplete="off">
            <span class="unit">원</span>
          </div>
        </div>
        <label class="checkrow" for="fr-small" style="margin-top:18px">
          <input id="fr-small" name="smallAmountExempt" type="checkbox" checked>
          <span>소액부징수 적용 (소득세 1,000원 미만이면 0원)</span>
        </label>
        <p class="form-note">3.3%는 소득세 3%와 지방소득세 0.3%를 합한 비율입니다. 지급처가 세금을 떼지 않았다면 3.3%를 적용하지 않습니다.</p>
      </form>
      <div class="calc-result">
        <div id="fr-result" aria-live="polite"></div>
        <div class="calc-actions" data-actions="freelance">
          <label class="month-pick">기록 월 <input type="month" data-track-month></label>
          <button type="button" class="btn btn-primary" data-track-add>이번 달 정산 기록장에 추가</button>
          <button type="button" class="btn btn-ghost" data-print>정산 청구서 인쇄</button>
          <button type="button" class="btn btn-ghost" data-copy>요약 복사</button>
          <p class="track-status" data-track-status aria-live="polite"></p>
        </div>
      </div>
    </div>
  </section>
  <section class="print-sheet" id="fr-print-sheet" aria-hidden="true"></section>

  <section class="section">
    <div class="prose">
      <h2>3.3%는 어떤 세금인가</h2>
      <p>프리랜서, 강사, 작가, 컨설턴트처럼 고용계약이 아니라 용역을 제공하고 대가를 받는 사람은 사업소득으로 처리됩니다. 지급하는 쪽은 소득세법 제127조에 따라 세금을 미리 떼고 지급하는데, 이때 적용하는 세율이 소득세 3%와 지방소득세 0.3%를 합한 3.3%입니다.</p>
      <p>지방소득세는 소득세액의 10%입니다. 소득세 3%에 0.3%가 더해지는 구조라서, 계약금액 100만원이면 소득세 30,000원과 지방소득세 3,000원을 합해 33,000원이 공제되고 967,000원을 받습니다.</p>
      <div class="formula">소득세 = 계약금액 × 3%<br>지방소득세 = 소득세 × 10% (계약금액의 0.3%)<br>실지급액 = 계약금액 − 3.3%</div>
      <div class="example">
        <p>계산 예시: 계약금액 100만원</p>
        <p>소득세 1,000,000 × 3% = 30,000원<br>
        지방소득세 30,000 × 10% = 3,000원<br>
        실지급액 1,000,000 − 33,000 = 967,000원</p>
      </div>

      <h2>실지급액에서 계약금액 역산하기</h2>
      <p>받고 싶은 금액이 정해져 있을 때 계약금액을 구하려면 3.3%를 더하는 것이 아니라 나누어야 합니다. 세금은 계약금액 전체에 붙기 때문에, 실지급액에 0.033을 곱하면 실제보다 적게 나옵니다.</p>
      <div class="formula">계약금액 = 실지급액 ÷ 0.967</div>
      <p>예를 들어 실지급액 300만원을 원하면 계약금액은 3,000,000 ÷ 0.967 = 3,102,378원입니다. 여기에 3.3%를 적용하면 소득세 93,071원, 지방소득세 9,307원이 공제되어 실지급액이 약 300만원이 됩니다. 1원 단위 반올림 때문에 몇 원 차이가 날 수 있습니다.</p>

      <h2>3.3%는 최종 세금이 아니다</h2>
      <p>3.3% 원천징수는 종합소득세를 미리 낸다는 의미입니다. 다음 해 5월에 다른 소득과 합산해 종합소득세를 신고하고, 미리 낸 세금과 실제 세금을 비교해 환급받거나 더 냅니다. 프리랜서 소득이 적고 단순경비율을 적용하면 대부분 원천징수분이 환급되지만, 소득이 크거나 다른 소득이 많으면 추가 납부가 생길 수 있습니다.</p>
      <p>지급처가 세금계산서를 발급하는 사업자 거래라면 원천징수 없이 계약금액 전액을 받는 경우가 많습니다. 반대로 세금계산서 없이 개인에게 용역비를 지급하면 3.3%를 떼는 것이 일반적입니다. 어떤 방식으로 처리됐는지에 따라 현금 흐름이 달라지므로 계약 전에 확인하세요.</p>

      <h2>소액부징수와 4대보험</h2>
      <p>소득세법 제86조는 징수할 세액이 1,000원 미만이면 징수하지 않도록 정합니다. 소득세가 1,000원 미만이 되려면 계약금액이 33,333원 이하입니다. 이 계산기는 이 조건을 자동으로 반영하며, 체크를 해제하면 이론상 세액을 그대로 보여줍니다.</p>
      <p>프리랜서는 근로자가 아니므로 고용보험과 산재보험을 제외한 건강보험, 국민연금을 지역가입자로 본인이 부담합니다. 3.3%를 떼고 받은 금액에서 4대보험료가 추가로 나갈 수 있으니, 실수령액을 계획할 때 함께 고려해야 합니다.</p>

      <h2>계산할 때 자주 틀리는 부분</h2>
      <ul>
        <li><strong>실지급액에 3.3%를 곱해 역산</strong>: 세금은 계약금액 전체에 붙으므로 실지급액을 0.967로 나눠야 합니다. 3.3%를 더하면 계약금액이 적게 나옵니다.</li>
        <li><strong>소득세와 지방소득세를 따로 반올림</strong>: 실제 지급에서는 1원 단위 차이가 생길 수 있습니다. 급여명세서와 몇 원 차이가 나도 계산 오류로 단정하지 마세요.</li>
        <li><strong>3.3%를 떼지 않은 지급</strong>: 사업자 간 거래나 세금계산서 발급 거래는 원천징수 없이 전액을 받을 수 있습니다. 계약 형태를 먼저 확인하세요.</li>
        <li><strong>4대보험을 빼먹은 생활비 계획</strong>: 3.3%를 뺀 금액에서 건강보험과 국민연금이 추가로 나갈 수 있습니다.</li>
      </ul>
      <p>기타소득으로 처리되는 원고료·강연료는 8.8%가 적용됩니다. 두 비율의 차이는 <a href="/guides/3-3-vs-8-8/">3.3%와 8.8%의 차이</a>에서 자세히 다룹니다.</p>

      <h2>계약금액별 실수령액 표</h2>
      <p>소득세 3%와 지방소득세 0.3%를 떼었을 때 실제로 들어오는 금액입니다. 지급처가 한 건에 모아 지급하든 건별로 나누어 지급하든 비율은 같습니다.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>계약금액</th><th class="num">소득세 3%</th><th class="num">지방소득세 0.3%</th><th class="num">실지급액</th></tr></thead>
          <tbody>
            <tr><td>500,000원</td><td class="num">15,000원</td><td class="num">1,500원</td><td class="num">483,500원</td></tr>
            <tr><td>1,000,000원</td><td class="num">30,000원</td><td class="num">3,000원</td><td class="num">967,000원</td></tr>
            <tr><td>3,000,000원</td><td class="num">90,000원</td><td class="num">9,000원</td><td class="num">2,901,000원</td></tr>
            <tr><td>5,000,000원</td><td class="num">150,000원</td><td class="num">15,000원</td><td class="num">4,835,000원</td></tr>
          </tbody>
        </table>
      </div>
      <p>한 달에 100만원짜리 건을 네 번 받았다면 실수령은 3,868,000원이고, 같은 조건이 12개월 이어지면 계약금액 4,800만원에 실수령 4,641만 6천원이 됩니다. 이 금액에서 다시 건강보험료와 국민연금이 나가므로, 생활비 계산은 실수령이 아니라 보험료를 뺀 금액으로 하는 편이 안전합니다.</p>

      <h2>프리랜서가 놓치는 보험과 신고 의무</h2>
      <p>프리랜서는 근로자가 아니므로 회사가 절반을 부담하는 사업장가입자가 아니라 지역가입자로 건강보험과 국민연금을 내는 경우가 많습니다. 소득이 잠혀 보험료가 오를 수 있으니, 3.3%를 뺀 금액을 전부 생활비로 잠으면 연말에 부담이 생깁니다.</p>
      <ul>
        <li><strong>건강보험·국민연금</strong>: 지역가입자로 부과되면 소득과 재산을 기준으로 정해집니다. 직장가입자와 공제 방식이 다릅니다.</li>
        <li><strong>종합소득세 신고</strong>: 다음 해 5월에 스스로 신고해야 합니다. 회사가 해 주는 연말정산과는 다릅니다.</li>
        <li><strong>부가가치세</strong>: 사업자등록을 하고 과세대상 용역을 제공한다면 별도로 신고해야 합니다. 인적용역 중 일부는 부가세 면세입니다.</li>
        <li><strong>지급명세서 대조</strong>: 내가 받은 금액과 홈택스 지급명세서가 다르면 신고 전에 정정을 요청해야 합니다.</li>
      </ul>
      <p>3.3%를 떼고 받았다면 이미 낸 세금이 있으므로, 다음 해 5월에 신고하면 돌려받을 수 있는 경우가 적지 않습니다. 절차는 <a href="/guides/freelancer-tax-refund/">3.3% 프리랜서 종합소득세 환급·기한후신고</a> 가이드에서 단계별로 정리했습니다.</p>
    </div>
  </section>
</div>
`,
  faq: [
    {
      q: "3.3%는 누가 떼나요?",
      a: "<p>용역비를 지급하는 회사나 플랫폼이 원천징수의무자로서 소득세 3%와 지방소득세 0.3%를 떼고 나머지를 지급합니다. 프리랜서가 따로 신청하지 않아도 적용되는 것이 원칙입니다.</p>"
    },
    {
      q: "3.3%와 8.8%는 무엇이 다른가요?",
      a: "<p>3.3%는 사업소득(인적용역)에 적용되는 소득세 3%와 지방소득세 0.3%입니다. 8.8%는 기타소득에 소득세 20%를 적용하되 필요경비 60%를 인정해 실효세율이 8.8%가 되는 경우입니다. 소득의 성격에 따라 적용 세율이 다릅니다.</p>"
    },
    {
      q: "3.3%를 떼면 세금 신고를 안 해도 되나요?",
      a: "<p>아닙니다. 원천징수는 미리 낸 세금일 뿐이고, 다음 해 5월에 종합소득세를 신고해 정산해야 합니다. 소득이 적어 환급되는 경우에도 신고해야 환급받을 수 있습니다.</p>"
    },
    {
      q: "계약금액과 실지급액 중 어느 쪽으로 협상해야 하나요?",
      a: "<p>세금과 4대보험, 경비를 모두 고려한 실수령액으로 비교하는 것이 안전합니다. 실지급액을 기준으로 계약한다면 계약서에 세금 부담 주체와 지급액 기준을 명확히 적어 두세요.</p>"
    },
    {
      q: "소액부징수는 자동으로 적용되나요?",
      a: "<p>소득세가 1,000원 미만이면 징수하지 않는 것이 법 기준입니다. 다만 지급처의 급여 시스템에 따라 처리 방식이 다를 수 있으므로, 소액이라면 지급명세서를 확인하는 것이 좋습니다.</p>"
    },
    {
      q: "3.3%를 떼고 받은 소득도 돌려받을 수 있나요?",
      a: "<p>가능합니다. 3.3%는 미리 낸 세금이므로 다음 해 5월 종합소득세 신고에서 경비율과 공제를 반영해 정산합니다. 소득이 적고 단순경비율을 적용하면 원천징수분이 환급되는 경우가 많습니다. 신고하지 않으면 환급도 받을 수 없습니다.</p>"
    }
  ],
  related: ["business-income", "other-income", "ordinary-wage"]
};
