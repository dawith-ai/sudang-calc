export const page = {
  kind: "tool",
  slug: "shift-allowance",
  path: "/calculators/shift-allowance/",
  category: "포괄임금·교대",
  categoryHref: "/#shift",
  navLabel: "교대·야간",
  summary: "3조 2교대·4조 2교대 근무자의 야간가산수당과 휴일 중복 수당을 계산합니다.",
  title: "교대근무 야간수당 계산기 2026 | 3조 2교대·4조 2교대",
  description:
    "월 통상임금과 야간근무 횟수, 1회 야간근무 시간을 입력하면 22시~06시 야간가산수당 0.5배와 휴일 야간 중복 수당(2배, 2.5배)을 교대근무 형태에 맞춰 계산합니다.",
  keywords: ["교대근무 야간수당", "3조 2교대 수당", "4조 2교대 야간수당", "야간가산수당", "교대근무 계산기"],
  h1: "교대근무 야간수당 계산기",
  lead:
    "3조 2교대, 4조 2교대처럼 밤을 넘겨 일하는 근무표에 맞춰 야간가산수당을 계산합니다. 월 야간근무 횟수와 1회 야간시간을 넣으면 야간 0.5배 가산과 휴일 중복 수당을 나눠 보여줍니다.",
  body: `
<section class="tool-hero">
  <div class="wrap">
    <h1>교대근무 야간수당 계산기</h1>
    <p class="lead">3조 2교대, 4조 2교대처럼 밤을 넘겨 일하는 근무표에 맞춰 야간가산수당을 계산합니다. 월 야간근무 횟수와 1회 야간시간을 넣으면 야간 0.5배 가산과 휴일 중복 수당을 나눠 보여줍니다.</p>
    <div class="meta-line">
      <span>2026년 기준</span>
      <span>근로기준법 제56조</span>
      <span>휴일 중복 반영</span>
    </div>
  </div>
</section>
<div class="wrap">
  <section class="calc" aria-labelledby="calc-title">
    <div class="calc-head">
      <div>
        <h2 id="calc-title">야간가산수당 계산</h2>
        <p>야간근로는 22시부터 06시까지입니다. 근무표의 야간 횟수를 그대로 넣으세요.</p>
      </div>
      <span class="badge">무료 · 회원가입 없음</span>
    </div>
    <div class="calc-body">
      <form class="calc-form" data-calc="shift-allowance" data-result="sa-result">
        <div class="field-grid">
          <div class="field full">
            <label for="sa-monthly">월 통상임금</label>
            <div class="input-unit">
              <input id="sa-monthly" name="monthlyWage" type="text" inputmode="numeric" data-money value="2,600,000" autocomplete="off">
              <span class="unit">원</span>
            </div>
            <span class="hint">기본급과 통상임금에 포함되는 고정수당을 더한 금액. 209시간으로 나눠 통상시급을 구합니다.</span>
          </div>
          <div class="field">
            <label for="sa-count">월 야간근무 횟수</label>
            <div class="input-unit">
              <input id="sa-count" name="nightShifts" type="number" min="0" max="31" step="1" value="8" inputmode="numeric">
              <span class="unit">회</span>
            </div>
          </div>
          <div class="field">
            <label for="sa-hours">1회 야간근무 시간</label>
            <div class="input-unit">
              <input id="sa-hours" name="hoursPerShift" type="number" min="0" max="16" step="0.5" value="8" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
            <span class="hint">22시~06시에 실제로 일한 시간. 12시간 교대면 보통 8시간입니다.</span>
          </div>
          <div class="field">
            <label for="sa-holiday">그중 휴일 야간 횟수</label>
            <div class="input-unit">
              <input id="sa-holiday" name="holidayNightShifts" type="number" min="0" max="31" step="1" value="2" inputmode="numeric">
              <span class="unit">회</span>
            </div>
            <span class="hint">주휴일·공휴일에 걸친 야간근무. 휴일 가산이 함께 붙습니다.</span>
          </div>
        </div>
        <label class="checkrow" for="sa-over8" style="margin-top:18px">
          <input id="sa-over8" name="holidayOver8" type="checkbox">
          <span>휴일 근무가 8시간을 넘긴 뒤의 야간 (2.5배 적용)</span>
        </label>
        <p class="form-note">월 통상임금은 209시간 기준입니다. 주 40시간 미만 근무자는 주휴시간이 달라지므로 통상임금 계산기에서 월 소정근로시간을 먼저 확인하세요.</p>
      </form>
      <div class="calc-result">
        <div id="sa-result" aria-live="polite"></div>
        <div class="calc-actions" data-actions="shift-allowance">
          <label class="month-pick">기록 월 <input type="month" data-track-month></label>
          <button type="button" class="btn btn-primary" data-track-add>이번 달 정산 기록장에 추가</button>
          <button type="button" class="btn btn-ghost" data-copy>요약 복사</button>
          <p class="track-status" data-track-status aria-live="polite"></p>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="prose">
      <h2>교대근무 야간수당 공식</h2>
      <p>야간근로는 근로기준법 제56조에 따라 오후 10시부터 오전 6시까지의 근로를 말하며, 통상임금의 100분의 50 이상을 가산해야 합니다. 월급제 교대근무자는 대부분 기본급에 소정근로 대가가 이미 포함되어 있으므로, 야간근로에 대해서는 0.5배분을 추가로 받는 구조입니다.</p>
      <div class="formula">통상시급 = 월 통상임금 ÷ 209<br>야간가산수당 = 통상시급 × 야간근로시간 × 0.5<br>야간근로 총액(기본 포함) = 통상시급 × 야간근로시간 × 1.5<br>휴일 야간수당 = 통상시급 × 휴일 야간시간 × 2.0<br>휴일 8시간 초과 야간 = 통상시급 × 시간 × 2.5</div>
      <p>예를 들어 월 통상임금 260만원이면 통상시급은 2,600,000 ÷ 209 = 12,440.2원입니다. 월 야간근무 8회, 1회 8시간, 그중 2회가 휴일 야간이라면 평일 야간 48시간에 대한 가산은 12,440.2 × 48 × 0.5 = 298,564원이고, 휴일 야간 16시간은 12,440.2 × 16 × 2.0 = 398,086원입니다.</p>

      <h2>3조 2교대와 4조 2교대의 야간시간</h2>
      <p>교대 형태에 따라 한 번의 야간근무에 포함되는 야간시간이 다릅니다. 12시간 교대는 저녁에 출근해 아침에 퇴근하지만, 법이 정한 야간 시간대는 22시부터 06시까지이므로 그 구간만 세야 합니다.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>교대 형태</th><th>근무 예시</th><th class="num">1회 야간시간</th></tr></thead>
          <tbody>
            <tr><td>3조 2교대(12시간)</td><td>주간 08:00~20:00, 야간 20:00~08:00</td><td class="num">8시간</td></tr>
            <tr><td>3조 2교대(주·야·비)</td><td>주간 09:00~18:00, 야간 21:00~09:00</td><td class="num">8시간</td></tr>
            <tr><td>4조 2교대(12시간)</td><td>주간 07:00~19:00, 야간 19:00~07:00</td><td class="num">8시간</td></tr>
            <tr><td>4조 3교대(8시간)</td><td>조 06:00~14:00, 중 14:00~22:00, 야 22:00~06:00</td><td class="num">8시간</td></tr>
          </tbody>
        </table>
      </div>
      <p>월 야간 횟수는 근무표 주기에 따라 달라집니다. 3조 2교대라면 3일 주기로 주간과 야간이 바뀌어 월 9~10회, 4조 2교대라면 4일 주기로 월 7~8회 정도가 흔합니다. 정확한 횟수는 회사 근무표를 기준으로 세세요. 휴게시간은 야간시간에서 빼야 하므로, 22시부터 06시 사이에 실제로 쉬었다면 그 시간을 빼고 입력합니다.</p>

      <h2>휴일과 겹치면 왜 2배, 2.5배가 되나</h2>
      <p>휴일근로는 8시간 이내까지 0.5배, 8시간을 넘는 시간에는 1배를 가산합니다. 여기에 야간 가산 0.5배가 더해지므로, 휴일 8시간 이내의 야간근무는 기본 1배 + 휴일 0.5배 + 야간 0.5배 = 2배가 됩니다. 휴일 근무가 8시간을 넘긴 뒤의 야간이라면 기본 1배 + 휴일 1배 + 야간 0.5배 = 2.5배가 됩니다.</p>
      <p>예를 들어 휴일인 날 14시에 출근해 다음 날 02시에 퇴근했다면, 22시 이후 4시간은 8시간 초과 구간의 야간근로에 해당해 2.5배가 적용됩니다. 12시간 교대에서 휴일 근무가 밤까지 이어지는 경우가 여기에 해당하므로, 근무표에서 휴일 야간이 8시간 초과 구간인지 확인해 체크해 주세요.</p>

      <h2>교대제와 근로시간 제도</h2>
      <p>3조 2교대, 4조 2교대 같은 교대제는 근로기준법 제51조의 탄력적 근로시간제나 제51조의2의 선택적 근로시간제, 또는 일반 근로시간 규정으로 운영됩니다. 탄력적·선택적 근로시간제를 도입하려면 근로자대표와 서면 합의가 필요하고, 합의 내용에는 대상 근로자 범위, 정산 기간, 근로일과 근로일 사이의 휴게시간 등이 포함되어야 합니다.</p>
      <p>교대제를 새로 도입하거나 근무표를 바꿀 때 근로자대표와 합의가 없었다면, 근무표가 실제로 적용되더라도 연장·야간수당 계산에 영향을 줄 수 있습니다. 근무표 개편 전후의 임금 총액이 줄지 않았는지도 함께 살펴보세요. 근로기준법 제53조는 연장근로를 1주 12시간으로 제한하고 있으므로, 교대제라도 이 한도를 넘는 연장근무가 반복되면 별도 확인이 필요합니다.</p>

      <div class="example">
        <p>계산 예시: 월 통상임금 2,600,000원, 월 야간 8회, 1회 8시간, 휴일 야간 2회</p>
        <p>통상시급 2,600,000 ÷ 209 = 12,440.2원<br>
        평일 야간 48시간 가산 12,440.2 × 48 × 0.5 = 298,565원<br>
        휴일 야간 16시간 12,440.2 × 16 × 2.0 = 398,086원<br>
        야간 관련 합계(기본 포함) 1,293,780원<br>
        추가로 받아야 할 가산분 497,608원</p>
      </div>

      <h2>근무표와 명세서가 다를 때</h2>
      <p>교대근무는 야간 횟수가 매달 달라지므로, 명세서에 찍힌 야간수당이 이 계산 결과와 크게 다르면 근무표와 출퇴근 기록을 함께 대조해 보세요. 근로기준법 제48조에 따라 임금명세서에는 임금 구성항목과 계산방법이 적혀야 하므로, 야간근로 시간과 수당이 어떻게 계산되었는지 확인할 수 있어야 합니다.</p>
      <p>야간수당이 명세서에 아예 없거나, 야간근로 시간이 실제보다 적게 적혀 있다면 근무표 사본과 출퇴근 기록을 모아 두는 것이 좋습니다. 임금채권 소멸시효는 3년입니다. 통상시급이 확정되지 않았다면 <a href="/ordinary-wage/">통상임금 계산기</a>를 먼저 쓰고, 연장·휴일 가산까지 함께 봐야 한다면 <a href="/overtime/">야간·연장·휴일수당 계산기</a>를 이용하세요. 포괄임금 계약이라면 <a href="/calculators/comprehensive-wage/">포괄임금제 역산·분석기</a>로 기본급과 고정연장수당을 분리해 볼 수 있습니다.</p>
    </div>
  </section>
</div>
`,
  faq: [
    {
      q: "야간수당은 22시부터 6시까지 모두 1.5배인가요?",
      a: "<p>야간근로 자체에 대해서는 0.5배를 가산합니다. 월급제에서 기본급이 이미 지급되고 있다면 0.5배분을 추가로 받는 것이고, 시급제로 근무한 시간 전체를 정산한다면 기본 1배와 가산 0.5배를 합쳐 1.5배가 됩니다. 연장근로와 겹치면 2배까지 올라갑니다.</p>"
    },
    {
      q: "3조 2교대 12시간 근무면 야간시간은 몇 시간인가요?",
      a: "<p>보통 8시간입니다. 20시에 출근해 다음 날 08시에 퇴근하는 근무라면 22시부터 06시까지가 야간 시간대이므로 8시간이 됩니다. 휴게시간을 야간 시간대에 실제로 쉬었다면 그 시간은 빼야 합니다.</p>"
    },
    {
      q: "휴일 야간은 왜 2배나 2.5배가 되나요?",
      a: "<p>휴일근로 가산과 야간근로 가산이 겹치기 때문입니다. 휴일 8시간 이내 야간은 기본 1배에 휴일 0.5배와 야간 0.5배가 더해져 2배, 휴일 8시간을 넘긴 뒤의 야간은 휴일 가산이 1배로 올라가 2.5배가 됩니다.</p>"
    },
    {
      q: "월 급여에 야간수당이 포함되어 있으면 어떻게 하나요?",
      a: "<p>포괄임금제로 야간수당을 미리 포함한 계약이라면, 계약에 포함된 야간시간과 실제 야간시간을 비교해야 합니다. 실제가 더 많으면 차액을 청구할 수 있습니다. 이 계산기 결과와 계약서에 적힌 포함 시간을 함께 확인하세요.</p>"
    },
    {
      q: "교대근무 수당이 명세서에 없으면 어떻게 해야 하나요?",
      a: "<p>먼저 근무표와 출퇴근 기록으로 야간근로 시간을 확인하세요. 임금명세서에는 구성항목과 계산방법이 적혀야 하므로, 야간수당 항목이 빠졌다면 회사에 계산 내역을 요청할 수 있습니다. 차액이 확인되면 노무사 상담이나 노동청 진정을 검토하세요.</p>"
    }
  ],
  related: ["overtime", "comprehensive-wage", "weekly-holiday"]
};
