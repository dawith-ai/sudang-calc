export const page = {
  kind: "tool",
  slug: "overtime",
  category: "수당·통상임금",
  categoryHref: "/#sudang",
  navLabel: "야간·연장·휴일",
  summary: "통상시급으로 연장·야간·휴일 가산수당을 항목별로 계산합니다.",
  title: "야간수당 계산기 2026 | 연장·야간·휴일 가산수당 계산",
  description:
    "통상시급과 근로시간을 입력하면 근로기준법 제56조 가산율로 연장수당 1.5배, 야간수당 1.5배, 휴일수당 1.5배·2배를 계산합니다. 중복 가산과 5인 미만 예외까지 반영합니다.",
  keywords: ["야간수당 계산기", "연장근로수당", "휴일근로수당", "야간근로수당", "가산수당"],
  h1: "야간·연장·휴일수당 계산기",
  lead:
    "통상시급과 근로시간을 입력하면 근로기준법 제56조 가산율(1.5배, 2배, 2.5배)로 항목별 수당과 총액을 계산합니다. 야간과 연장이 겹치는 시간은 따로 입력하세요.",
  body: `
<section class="tool-hero">
  <div class="wrap">
    <h1>야간·연장·휴일수당 계산기</h1>
    <p class="lead">통상시급과 근로시간을 입력하면 근로기준법 제56조 가산율(1.5배, 2배, 2.5배)로 항목별 수당과 총액을 계산합니다. 야간과 연장이 겹치는 시간은 따로 입력하세요.</p>
    <div class="meta-line">
      <span>2026년 기준</span>
      <span>근로기준법 제56조</span>
      <span>5인 미만 예외 반영</span>
    </div>
  </div>
</section>
<div class="wrap">
  <section class="calc" aria-labelledby="calc-title">
    <div class="calc-head">
      <div>
        <h2 id="calc-title">가산수당 계산</h2>
        <p>항목별 시간을 입력하면 기본급과 가산분을 나눠 보여줍니다.</p>
      </div>
      <span class="badge">무료 · 회원가입 없음</span>
    </div>
    <div class="calc-body">
      <form class="calc-form" data-calc="overtime" data-result="ot-result">
        <div class="field-grid">
          <div class="field full">
            <label for="ot-hourly">통상시급</label>
            <div class="input-unit">
              <input id="ot-hourly" name="hourlyWage" type="text" inputmode="numeric" data-money value="12,000" autocomplete="off">
              <span class="unit">원</span>
            </div>
            <span class="hint">통상임금을 209시간으로 나눈 시급. <a href="/ordinary-wage/">통상임금 계산기</a>에서 먼저 구할 수 있습니다.</span>
          </div>
        </div>

        <h3 class="form-section">평일 근로</h3>
        <div class="field-grid">
          <div class="field">
            <label for="ot-overtime">연장근로</label>
            <div class="input-unit">
              <input id="ot-overtime" name="overtime" type="number" min="0" max="200" step="0.5" value="10" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field">
            <label for="ot-night">야간근로(22시~06시)</label>
            <div class="input-unit">
              <input id="ot-night" name="night" type="number" min="0" max="200" step="0.5" value="5" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field full">
            <label for="ot-overtime-night">연장 + 야간 중복</label>
            <div class="input-unit">
              <input id="ot-overtime-night" name="overtimeNight" type="number" min="0" max="200" step="0.5" value="2" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
            <span class="hint">22시 이후에 연장근로를 한 시간. 위 연장·야간 시간과 겹치지 않게 따로 입력하세요.</span>
          </div>
        </div>

        <h3 class="form-section">휴일 근로</h3>
        <div class="field-grid">
          <div class="field">
            <label for="ot-holiday8">8시간 이내</label>
            <div class="input-unit">
              <input id="ot-holiday8" name="holiday8" type="number" min="0" max="200" step="0.5" value="8" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field">
            <label for="ot-holiday-over8">8시간 초과</label>
            <div class="input-unit">
              <input id="ot-holiday-over8" name="holidayOver8" type="number" min="0" max="200" step="0.5" value="2" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field">
            <label for="ot-holiday-night">휴일 야간(8시간 이내)</label>
            <div class="input-unit">
              <input id="ot-holiday-night" name="holidayNight" type="number" min="0" max="200" step="0.5" value="0" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field">
            <label for="ot-holiday-over8-night">휴일 야간(8시간 초과)</label>
            <div class="input-unit">
              <input id="ot-holiday-over8-night" name="holidayOver8Night" type="number" min="0" max="200" step="0.5" value="0" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
        </div>

        <label class="checkrow" for="ot-small" style="margin-top:18px">
          <input id="ot-small" name="smallBusiness" type="checkbox">
          <span>5인 미만 사업장 (가산수당 미적용)</span>
        </label>

        <label class="checkrow verify-toggle" for="ot-verify" style="margin-top:14px">
          <input id="ot-verify" name="verifyStatement" type="checkbox">
          <span>내 급여명세서와 비교 (오차 검증)</span>
        </label>
        <div class="verify-box" id="ot-verify-box" hidden>
          <div class="field full">
            <label for="ot-statement">실제 명세서에 찍힌 가산수당(원)</label>
            <div class="input-unit">
              <input id="ot-statement" name="statementAmount" type="text" inputmode="numeric" data-money value="0" autocomplete="off">
              <span class="unit">원</span>
            </div>
            <span class="hint">명세서의 연장·야간·휴일수당을 모두 더한 금액. 1,000원 이내 차이는 정상으로 봅니다.</span>
          </div>
        </div>
        <p class="form-note">입력하는 즉시 계산됩니다. 중복 시간을 따로 입력하면 이중 계산을 피할 수 있습니다.</p>
      </form>
      <div class="calc-result">
        <div id="ot-result" aria-live="polite"></div>
        <div class="calc-actions" data-actions="overtime">
          <label class="month-pick">기록 월 <input type="month" data-track-month></label>
          <button type="button" class="btn btn-primary" data-track-add>이번 달 정산 기록장에 추가</button>
          <button type="button" class="btn btn-ghost" data-print>정산 명세서 인쇄</button>
          <button type="button" class="btn btn-ghost" data-copy>요약 복사</button>
          <p class="track-status" data-track-status aria-live="polite"></p>
        </div>
      </div>
    </div>
  </section>
  <section class="print-sheet" id="ot-print-sheet" aria-hidden="true"></section>

  <section class="section">
    <div class="prose">
      <h2>근로기준법 제56조 가산율</h2>
      <p>근로기준법 제56조는 연장근로, 야간근로, 휴일근로에 대해 통상임금의 50% 이상을 더 지급하도록 정합니다. 실제 급여에서는 기본급 100%에 가산 50%를 더해 1.5배로 계산하는 방식이 일반적입니다.</p>
      <div class="formula">연장수당 = 통상시급 × 연장시간 × 1.5<br>야간수당 = 통상시급 × 야간시간 × 1.5<br>휴일수당 = 통상시급 × 휴일시간 × 1.5 (8시간 초과분은 2.0배)</div>
      <div class="table-scroll">
        <table>
          <thead><tr><th>구분</th><th>적용 시간</th><th class="num">배율</th></tr></thead>
          <tbody>
            <tr><td>연장근로</td><td>1일 8시간 또는 1주 40시간을 넘긴 시간</td><td class="num">1.5배</td></tr>
            <tr><td>야간근로</td><td>22시부터 06시 사이</td><td class="num">1.5배</td></tr>
            <tr><td>연장 + 야간</td><td>22시 이후의 연장근로</td><td class="num">2.0배</td></tr>
            <tr><td>휴일근로 8시간 이내</td><td>휴일 근무의 첫 8시간</td><td class="num">1.5배</td></tr>
            <tr><td>휴일근로 8시간 초과</td><td>휴일 근무 8시간을 넘긴 시간</td><td class="num">2.0배</td></tr>
            <tr><td>휴일 야간</td><td>휴일 근무 중 22시 이후</td><td class="num">2.0배 또는 2.5배</td></tr>
          </tbody>
        </table>
      </div>
      <p>가산은 중복해서 붙습니다. 야간에 연장근로를 하면 연장 50%와 야간 50%가 함께 적용되어 2배가 됩니다. 휴일 8시간을 넘긴 시간에 야간근로까지 하면 휴일 100%, 야간 50%가 더해져 2.5배가 됩니다. 이 계산기는 이 중복을 피하기 위해 연장, 야간, 연장+야간, 휴일 8시간 이내, 휴일 8시간 초과, 휴일 야간을 따로 입력받습니다.</p>

      <div class="example">
        <p>계산 예시: 통상시급 12,000원, 연장 10시간, 야간 5시간, 연장+야간 2시간, 휴일 8시간과 2시간</p>
        <p>연장 10 × 12,000 × 1.5 = 180,000원<br>
        야간 5 × 12,000 × 1.5 = 90,000원<br>
        연장+야간 2 × 12,000 × 2 = 48,000원<br>
        휴일 8 × 12,000 × 1.5 = 144,000원<br>
        휴일 초과 2 × 12,000 × 2 = 48,000원<br>
        합계 510,000원 (기본급 324,000원 + 가산 186,000원)</p>
      </div>

      <h2>5인 미만 사업장은 가산이 없다</h2>
      <p>상시 근로자 5인 미만 사업장에는 근로기준법 제56조가 적용되지 않습니다. 연장, 야간, 휴일 근로를 해도 1.5배 가산을 주지 않아도 된다는 뜻입니다. 다만 근로계약이나 취업규칙에서 가산수당을 주기로 정했다면 그 약속을 따라야 합니다. 계산기에서 5인 미만을 체크하면 입력한 시간을 1배로만 계산합니다.</p>

      <h2>휴일근로와 연장근로의 관계</h2>
      <p>휴일근로는 휴일 가산이 적용되고, 휴일 근무가 8시간을 넘으면 그 초과분에 100% 가산이 붙습니다. 휴일근무 시간이 주 40시간을 넘는지도 함께 따져 연장근로 해당 여부를 판단해야 합니다. 실무에서는 휴일근로와 연장근로를 별도로 계산한 뒤 합산하는 경우가 많습니다.</p>

      <h2>포괄임금제와 실제 지급액</h2>
      <p>포괄임금제는 연장·야간·휴일수당을 미리 포함해 월급을 정하는 방식입니다. 포함된 수당이 실제 근로시간에 못 미치면 차액을 청구할 수 있고, 근로자에게 불리하게 연장근로를 무제한 허용하는 계약은 효력이 부정될 수 있습니다. 급여명세서에 가산수당이 어떻게 표시되는지 확인하고, 이 계산 결과와 비교해 보세요.</p>

      <h2>근무 기록이 없을 때</h2>
      <p>출퇴근 기록이 없거나 실제 근무시간과 다르게 적혀 있으면 가산수당을 계산하기 어렵습니다. 이때는 업무 메신저, 일지, CCTV, 동료 진술 같은 자료로 근무시간을 확인합니다. 회사가 근로시간을 관리하지 않았다면 사용자가 주장하는 시간이 인정되는 경우도 있으므로, 매일 근무 시작과 종료 시간을 따로 적어 두는 것이 안전합니다.</p>
      <p>휴게시간은 근로시간에 포함되지 않습니다. 점심시간 1시간을 실제로 쉬었다면 그 시간은 가산수당 계산에서 빼야 합니다. 반대로 휴게시간에도 손님을 응대하거나 자리를 비울 수 없었다면 근로시간으로 볼 수 있으므로, 근무 형태를 함께 살펴야 합니다.</p>
      <p>가산수당은 통상시급이 기준이므로 먼저 <a href="/ordinary-wage/">통상임금 계산기</a>로 시급을 확인하는 것이 정확합니다. 주휴수당은 <a href="/weekly-holiday/">주휴수당 계산기</a>에서 따로 계산할 수 있습니다.</p>

      <h2>한 달치 가산수당 정산 예시</h2>
      <p>통상시급 12,000원인 근로자가 한 달 동안 연장·야간·휴일근로를 섞어 했을 때의 정산 예입니다. 겹치는 시간은 따로 떼어 항목별로 계산합니다.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>항목</th><th>시간</th><th>배율</th><th class="num">금액</th></tr></thead>
          <tbody>
            <tr><td>평일 연장근로</td><td>20시간</td><td>1.5배</td><td class="num">360,000원</td></tr>
            <tr><td>평일 야간근로(연장과 미중복)</td><td>10시간</td><td>1.5배</td><td class="num">180,000원</td></tr>
            <tr><td>야간 연장근로</td><td>4시간</td><td>2.0배</td><td class="num">96,000원</td></tr>
            <tr><td>휴일근로 8시간 이내</td><td>8시간</td><td>1.5배</td><td class="num">144,000원</td></tr>
            <tr><td>휴일근로 8시간 초과</td><td>3시간</td><td>2.0배</td><td class="num">72,000원</td></tr>
            <tr><td>합계</td><td>45시간</td><td></td><td class="num">852,000원</td></tr>
          </tbody>
        </table>
      </div>
      <p>합계 852,000원은 기본급 540,000원(45시간 × 12,000원)과 가산분 312,000원으로 나뉩니다. 급여명세서에 가산수당이 기본급과 구분되지 않고 함께 적혀 있다면 이렇게 기본분과 가산분을 나눠 비교해 보면 지급이 맞는지 확인하기 쉽습니다.</p>

      <h2>연장근로에는 주 12시간 한도가 있다</h2>
      <p>5인 이상 사업장에서는 근로기준법 제53조에 따라 1주 최대 12시간까지만 연장근로를 시킬 수 있고, 휴일근로를 포함하면 주 52시간이 됩니다. 당사자 합의로 12시간을 넘긴 경우 사용자는 근로기준법 위반이 되며, 이때도 실제 일한 시간에 대한 임금과 가산수당은 지급해야 합니다.</p>
      <p>업무량이 급증한 경우에는 근로자대표와 서면 합의 후 고용노동부 장관의 승인을 받아 일정 기간 연장근로 한도를 넘기는 특별연장근로 제도가 있습니다. 허가 없이 오래 일했다는 이유만으로 가산수당이 달라지는 것은 아니지만, 한도를 넘는 근로 자체가 법 위반이 될 수 있습니다.</p>

      <h2>휴게시간과 실근로시간 구분</h2>
      <p>근로기준법 제54조는 4시간 이상 근무하면 30분, 8시간 이상 근무하면 1시간 이상의 휴게시간을 주도록 정합니다. 휴게시간은 근로시간이 아니므로 가산수당 계산에서 빠집니다. 9시간을 머물렀어도 1시간을 쉬었다면 연장근로는 8시간 기준으로 따져야 합니다.</p>
      <p>반대로 휴게시간에도 응대를 해야 하거나 자리를 비울 수 없었다면 그 시간은 근로시간으로 볼 수 있습니다. 매장 1인 근무, 교대 인수인계 시간처럼 실제로 쉬지 못한 경우가 여기에 해당하므로, 근무표와 업무 형태를 함께 확인해야 합니다.</p>

      <h2>가산수당이 부족할 때 확인할 것</h2>
      <ul>
        <li><strong>출퇴근 기록</strong>: 시스템 기록이 없다면 업무 메신저 시간, 일지, 매장 마감 사진도 근무시간의 근거가 됩니다.</li>
        <li><strong>급여명세서의 수당 항목</strong>: 연장·야간·휴일수당이 따로 표시됐는지, 시간이 몇 시간으로 적혔는지 봅니다.</li>
        <li><strong>포괄임금 합의서</strong>: 고정 연장시간이 몇 시간으로 약정됐는지 확인합니다. 실제 근무가 약정 시간을 넘으면 차액 청구 대상입니다.</li>
        <li><strong>통상시급 산정 근거</strong>: 기본급에 어떤 수당을 넣었는지에 따라 가산수당이 달라집니다.</li>
        <li><strong>청구 기한</strong>: 임금 채권의 소멸시효는 3년입니다. 근무기록은 매달 따로 보관하는 것이 안전합니다.</li>
      </ul>
    </div>
  </section>
</div>
`,
  faq: [
    {
      q: "야간수당은 몇 시부터 몇 시까지인가요?",
      a: "<p>근로기준법 제56조는 오후 10시부터 오전 6시까지의 근로를 야간근로로 봅니다. 이 시간대에 일한 시간에 대해 통상임금의 50% 이상을 가산합니다.</p>"
    },
    {
      q: "연장근로와 야간근로가 겹치면 어떻게 계산하나요?",
      a: "<p>연장 50%와 야간 50%가 함께 적용되어 2배가 됩니다. 계산기에서는 '연장 + 야간 중복' 항목에 그 시간을 넣으면 2배로 계산됩니다.</p>"
    },
    {
      q: "5인 미만 사업장도 연장수당을 받을 수 있나요?",
      a: "<p>5인 미만 사업장에는 가산수당 규정이 적용되지 않습니다. 다만 근로계약이나 취업규칙에서 가산수당을 지급하기로 정했다면 약속한 금액을 받아야 합니다.</p>"
    },
    {
      q: "휴일근로는 무조건 1.5배인가요?",
      a: "<p>휴일근로 8시간까지는 1.5배, 8시간을 넘는 시간은 2배입니다. 휴일 야간근로는 여기에 야간 가산 50%가 더해져 2배 또는 2.5배가 됩니다.</p>"
    },
    {
      q: "포괄임금제인데 가산수당을 따로 받을 수 있나요?",
      a: "<p>계약에 포함된 수당이 실제 근로시간에 못 미치면 차액을 청구할 수 있습니다. 근로시간 산정이 어렵지 않은데도 연장근로를 무제한 포함하는 계약은 효력이 부정될 수 있습니다. 급여명세서와 근무기록을 함께 확인하세요.</p>"
    },
    {
      q: "연장근로는 한 달에 몇 시간까지 가능한가요?",
      a: "<p>5인 이상 사업장은 1주 12시간이 법정 한도입니다(근로기준법 제53조). 휴일근로를 포함하면 주 52시간이 상한이며, 이를 넘기면 사용자는 법 위반이 됩니다. 남은 시간에 대한 임금과 가산수당은 별도로 지급해야 합니다.</p>"
    }
  ],
  related: ["ordinary-wage", "weekly-holiday", "annual-leave"]
};
