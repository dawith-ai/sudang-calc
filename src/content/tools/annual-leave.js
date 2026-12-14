export const page = {
  kind: "tool",
  slug: "annual-leave",
  category: "수당·통상임금",
  categoryHref: "/#sudang",
  navLabel: "연차수당",
  summary: "법정 연차일수와 미사용 연차수당을 통상시급으로 계산합니다.",
  title: "연차수당 계산기 2026 | 미사용 연차일수·법정 연차 계산",
  description:
    "근속연수로 법정 연차일수를 구하고, 미사용 연차일수에 1일 통상임금을 곱해 연차수당을 계산합니다. 1년 미만 근로자, 3년 이상 가산, 소멸시효와 사용촉진까지 정리했습니다.",
  keywords: ["연차수당 계산기", "연차수당 계산", "미사용 연차수당", "연차 발생일수"],
  h1: "연차수당 계산기",
  lead:
    "근속연수로 법정 연차일수를 확인하고, 미사용 일수에 1일 통상임금을 곱해 연차수당을 계산합니다. 1년 미만 근로자와 3년 이상 가산도 반영됩니다.",
  body: `
<section class="tool-hero">
  <div class="wrap">
    <h1>연차수당 계산기</h1>
    <p class="lead">근속연수로 법정 연차일수를 확인하고, 미사용 일수에 1일 통상임금을 곱해 연차수당을 계산합니다. 1년 미만 근로자와 3년 이상 가산도 반영됩니다.</p>
    <div class="meta-line">
      <span>2026년 기준</span>
      <span>근로기준법 제60조</span>
      <span>1년 미만·가산 연차 반영</span>
    </div>
  </div>
</section>
<div class="wrap">
  <section class="calc" aria-labelledby="calc-title">
    <div class="calc-head">
      <div>
        <h2 id="calc-title">연차수당 계산</h2>
        <p>연차수당은 미사용 일수에 1일 통상임금을 곱해 구합니다.</p>
      </div>
      <span class="badge">무료 · 회원가입 없음</span>
    </div>
    <div class="calc-body">
      <form class="calc-form" data-calc="annual-leave" data-result="al-result">
        <div class="field-grid">
          <div class="field full">
            <label for="al-hourly">통상시급</label>
            <div class="input-unit">
              <input id="al-hourly" name="hourlyWage" type="text" inputmode="numeric" data-money value="12,000" autocomplete="off">
              <span class="unit">원</span>
            </div>
          </div>
          <div class="field">
            <label for="al-daily">1일 소정근로시간</label>
            <div class="input-unit">
              <input id="al-daily" name="dailyHours" type="number" min="1" max="12" step="0.5" value="8" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field">
            <label for="al-years">근속연수</label>
            <div class="input-unit">
              <input id="al-years" name="years" type="number" min="0" max="50" step="0.1" value="3" inputmode="decimal">
              <span class="unit">년</span>
            </div>
          </div>
          <div class="field">
            <label for="al-months">1년 미만 개근 월수</label>
            <div class="input-unit">
              <input id="al-months" name="monthsUnderOneYear" type="number" min="0" max="11" step="1" value="0" inputmode="numeric">
              <span class="unit">개월</span>
            </div>
            <span class="hint">근속연수가 1년 미만일 때만 사용합니다.</span>
          </div>
          <div class="field">
            <label for="al-unused">미사용 연차일수</label>
            <div class="input-unit">
              <input id="al-unused" name="unusedDays" type="number" min="0" max="40" step="0.5" value="5" inputmode="decimal">
              <span class="unit">일</span>
            </div>
          </div>
        </div>
        <p class="form-note">법정 연차일수는 입사일 기준으로 계산합니다. 회계연도 기준으로 운영하는 회사는 발생일수가 달라질 수 있습니다.</p>
      </form>
      <div class="calc-result" id="al-result" aria-live="polite"></div>
    </div>
  </section>

  <section class="section">
    <div class="prose">
      <h2>연차수당 계산 공식</h2>
      <div class="formula">연차수당 = 미사용 연차일수 × 1일 통상임금<br>1일 통상임금 = 통상시급 × 1일 소정근로시간</div>
      <p>연차수당은 연차를 쓰지 못한 일수에 하루치 통상임금을 곱해 계산합니다. 하루 8시간 근무자라면 1일 통상임금은 통상시급의 8배입니다. 월급제 근로자는 통상시급을 먼저 구해야 하므로 <a href="/ordinary-wage/">통상임금 계산기</a>로 시급을 확인하는 것이 정확합니다.</p>
      <div class="example">
        <p>계산 예시: 통상시급 12,000원, 1일 8시간, 미사용 5일</p>
        <p>1일 통상임금 12,000 × 8 = 96,000원<br>
        연차수당 96,000 × 5 = 480,000원</p>
      </div>

      <h2>법정 연차일수</h2>
      <p>근로기준법 제60조에 따라 1년 동안 80% 이상 출근한 근로자는 15일의 유급휴가를 받습니다. 1년 미만이거나 출근율이 80%에 못 미치면 1개월 개근마다 1일이 발생하고, 최대 11일까지 쓸 수 있습니다.</p>
      <p>3년 이상 근속하면 최초 1년을 넘는 기간에 대해 2년마다 1일씩 늘어납니다. 3년 차에 16일, 5년 차에 17일, 21년 차에 25일이 되고 그 이후로는 25일이 상한입니다. 회사가 법정 기준보다 더 주는 것은 가능하지만, 덜 주는 것은 법 위반입니다.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>근속</th><th class="num">연차일수</th><th>비고</th></tr></thead>
          <tbody>
            <tr><td>1년 미만</td><td class="num">최대 11일</td><td>1개월 개근 시 1일</td></tr>
            <tr><td>1년</td><td class="num">15일</td><td>출근율 80% 이상</td></tr>
            <tr><td>3년</td><td class="num">16일</td><td>2년마다 1일 가산 시작</td></tr>
            <tr><td>5년</td><td class="num">17일</td><td></td></tr>
            <tr><td>21년 이상</td><td class="num">25일</td><td>법정 상한</td></tr>
          </tbody>
        </table>
      </div>

      <h2>연차가 소멸하는 시점과 사용촉진</h2>
      <p>연차휴가 사용권은 발생일로부터 1년 안에 쓰지 않으면 원칙적으로 소멸합니다. 회사가 연차 사용을 촉구하는 사용촉진 절차를 법에 정한 방식으로 하지 않았다면, 미사용 연차에 대한 보상 의무가 남습니다. 사용촉진은 서면으로 사용 기한과 미사용 시 처리 방침을 알리고, 근로자가 사용 계획을 제출하도록 하는 절차로 진행됩니다.</p>
      <p>퇴직 후 미사용 연차수당을 청구할 수 있는 기간은 3년입니다. 퇴직 시점에 정산하지 않았다면 급여명세서와 연차 사용 기록을 확인해 두는 것이 좋습니다. 회계연도 기준으로 연차를 관리하는 회사는 입사일 기준과 발생일수가 다를 수 있고, 입사 1년 차에는 두 방식 중 근로자에게 유리한 쪽을 적용해야 합니다.</p>

      <h2>연차수당과 퇴직금은 다르다</h2>
      <p>연차수당은 통상임금으로 계산하지만, 퇴직금은 평균임금으로 계산합니다. 평균임금은 퇴직 전 3개월 동안 실제로 받은 임금 총액을 그 기간의 일수로 나눈 금액입니다. 두 금액을 같은 것으로 보고 계산하면 차이가 생기므로 구분해서 확인하세요.</p>

      <h2>계산할 때 자주 틀리는 부분</h2>
      <ul>
        <li><strong>발생일수와 잔여일수를 혼동</strong>: 법정 발생일수 15일 중 10일을 썼다면 미사용은 5일입니다. 발생일수에 통상임금을 곱하면 안 됩니다.</li>
        <li><strong>1일 통상임금을 월급의 1/30으로 계산</strong>: 연차수당의 1일분은 통상시급에 1일 소정근로시간을 곱해 구합니다. 월급을 30으로 나누는 방식과 금액이 다를 수 있습니다.</li>
        <li><strong>연차수당에 가산수당을 더함</strong>: 연차수당은 미사용 휴가에 대한 보상이고, 연장·야간·휴일수당과는 별개입니다.</li>
        <li><strong>퇴직 정산을 빠뜨림</strong>: 퇴직할 때 남은 연차를 정산하지 않으면 나중에 청구해야 합니다. 퇴직 전에 잔여일수를 확인하세요.</li>
      </ul>
      <p>회사가 연차를 쓰라고 안내했는데도 사용하지 않아 소멸한 경우에는 사용촉진 절차가 제대로 이뤄졌는지가 핵심입니다. 구두로 "연차 쓰세요"라고 한 것만으로는 법이 정한 촉구로 보기 어려운 경우가 많습니다.</p>

      <h2>미사용 일수별 연차수당 예시</h2>
      <p>통상시급 12,000원, 1일 8시간 근로자(1일 통상임금 96,000원)를 기준으로 미사용 일수만 바꿔 본 표입니다.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>발생 연차</th><th>사용 일수</th><th>미사용 일수</th><th class="num">연차수당</th></tr></thead>
          <tbody>
            <tr><td>15일</td><td>15일</td><td>0일</td><td class="num">0원</td></tr>
            <tr><td>15일</td><td>12일</td><td>3일</td><td class="num">288,000원</td></tr>
            <tr><td>15일</td><td>10일</td><td>5일</td><td class="num">480,000원</td></tr>
            <tr><td>15일</td><td>5일</td><td>10일</td><td class="num">960,000원</td></tr>
            <tr><td>16일(3년 차)</td><td>4일</td><td>12일</td><td class="num">1,152,000원</td></tr>
          </tbody>
        </table>
      </div>
      <p>모두 사용한 해는 연차수당이 0원이고, 3년 차에 16일이 발생한 경우에는 1년 차보다 하루가 더해져 정산액도 커집니다. 다만 회사가 연차를 시간 단위로 나누어 쓰게 하는 경우에는 일수 대신 시간으로 정산되므로, 잔여 시간을 시간당 통상임금으로 계산해야 합니다.</p>

      <h2>출근율 80%는 하루로 따지면 어느 정도인가</h2>
      <p>1년 동안 80% 이상 출근했는지는 소정근로일을 기준으로 따집니다. 주 5일 근무자라면 한 해 소정근로일이 대략 245~250일이므로, 그 중 20%인 49~50일을 넘게 빠지면 15일이 아니라 1개월 개근 기준(최대 11일)이 적용됩니다.</p>
      <p>다만 법에서 정한 휴직·휴가 기간은 출근한 것으로 보는 규정과 행정해석이 있어서, 육아휴직·출산전후휴가·업무상 재해 요양기간이 있다면 단순히 결근 일수로만 계산하면 안 됩니다. 이런 기간이 섞여 있다면 인사팀에 출근율 산정 내역을 요청해 확인하는 것이 안전합니다.</p>

      <h2>퇴직할 때 연차 정산 체크리스트</h2>
      <ol>
        <li><strong>퇴사일 확정 전에 잔여 연차를 확인합니다.</strong> 마지막 근무일까지 발생한 연차와 사용 내역을 인사팀에 서면으로 요청하세요.</li>
        <li><strong>연차를 먼저 소진할지 결정합니다.</strong> 퇴사 전에 연차를 쓰면 수당 대신 휴일이 되고, 남기면 수당으로 정산됩니다. 금액과 일정 중 어느 쪽이 유리한지 비교해 보세요.</li>
        <li><strong>1일 통상임금 기준을 확인합니다.</strong> 통상시급에 1일 소정근로시간을 곱한 값입니다. 월급을 30으로 나눈 금액과 다를 수 있습니다.</li>
        <li><strong>급여명세서에 연차수당 항목이 따로 있는지 봅니다.</strong> 퇴직금과 섞여 지급되면 나중에 근거를 확인하기 어렵습니다.</li>
        <li><strong>정산이 빠졌다면 3년 안에 청구합니다.</strong> 미사용 연차수당 청구권의 소멸시효는 3년입니다.</li>
      </ol>
      <p>연차수당은 퇴직금의 평균임금을 구할 때도 영향을 줍니다. 산정 방식은 <a href="/guides/severance-average-wage/">퇴직금 평균임금 산입·제외 항목</a>에서 확인할 수 있습니다.</p>
    </div>
  </section>
</div>
`,
  faq: [
    {
      q: "연차수당은 언제 지급하나요?",
      a: "<p>연차 사용 기한이 끝난 뒤 정산해 지급하는 것이 일반적입니다. 퇴직할 때는 남은 연차를 정산해 퇴직일 이후 첫 급여일에 함께 지급하는 경우가 많습니다. 회사 규정에 따라 지급 시점이 다를 수 있습니다.</p>"
    },
    {
      q: "1년 미만 근로자도 연차수당을 받을 수 있나요?",
      a: "<p>네. 1개월 개근마다 1일씩 최대 11일의 연차가 발생하고, 쓰지 못한 일수는 수당으로 정산받을 수 있습니다. 다만 1년 미만 근로자의 연차는 입사일 기준으로 관리됩니다.</p>"
    },
    {
      q: "회사가 사용촉진을 하면 연차수당을 못 받나요?",
      a: "<p>법에서 정한 절차대로 사용촉진을 마치면 미사용 연차에 대한 보상 의무가 면제됩니다. 서면 촉구와 근로자의 사용 계획 제출 같은 절차가 지켜졌는지 확인해야 하며, 형식만 갖춘 촉구는 인정되지 않을 수 있습니다.</p>"
    },
    {
      q: "연차수당 청구권 소멸시효는 얼마인가요?",
      a: "<p>미사용 연차수당 청구권은 3년입니다. 퇴직 후에도 3년 안에 청구할 수 있지만, 연차 사용 기록과 급여명세서 같은 증빙을 준비해야 합니다.</p>"
    },
    {
      q: "회계연도 기준과 입사일 기준이 왜 다른가요?",
      a: "<p>회계연도 기준은 매년 1월 1일 같은 날짜에 연차를 일괄 부여하고, 입사일 기준은 개인별 입사일마다 부여합니다. 입사 1년 차에는 두 방식의 발생일수가 달라질 수 있어 근로자에게 유리한 쪽을 적용해야 합니다.</p>"
    },
    {
      q: "연차수당도 퇴직금 계산에 들어가나요?",
      a: "<p>퇴직금의 기준이 되는 평균임금을 구할 때 연차수당은 일한 기간 전체에 대한 보상이므로, 퇴직 전 3개월에 해당하는 부분만큼만 안분해 넣는 것이 판례와 행정해석의 태도입니다. 전액을 3개월 임금에 더하면 평균임금이 부풀려집니다.</p>"
    }
  ],
  related: ["ordinary-wage", "overtime", "weekly-holiday"]
};
