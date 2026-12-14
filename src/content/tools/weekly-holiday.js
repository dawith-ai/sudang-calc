export const page = {
  kind: "tool",
  slug: "weekly-holiday",
  category: "수당·통상임금",
  categoryHref: "/#sudang",
  navLabel: "주휴수당",
  summary: "주 15시간 이상 근로자의 주휴수당과 월 환산액을 계산합니다.",
  title: "주휴수당 계산기 2026 | 알바·단시간 근로자 주휴수당",
  description:
    "시급과 주 소정근로시간을 입력하면 주휴수당과 월 환산액을 계산합니다. 주 15시간 기준, 개근 조건, 주 40시간 미만 비례 계산, 2026년 최저임금 10,320원을 반영했습니다.",
  keywords: ["주휴수당 계산기", "주휴수당 계산", "알바 주휴수당", "단시간 근로자 주휴수당"],
  h1: "주휴수당 계산기",
  lead:
    "시급과 주 소정근로시간을 입력하면 주휴수당과 월 환산액을 계산합니다. 주 15시간 이상이면서 1주 소정근로일을 개근해야 받을 수 있습니다.",
  body: `
<section class="tool-hero">
  <div class="wrap">
    <h1>주휴수당 계산기</h1>
    <p class="lead">시급과 주 소정근로시간을 입력하면 주휴수당과 월 환산액을 계산합니다. 주 15시간 이상이면서 1주 소정근로일을 개근해야 받을 수 있습니다.</p>
    <div class="meta-line">
      <span>2026년 기준</span>
      <span>근로기준법 제55조</span>
      <span>최저임금 10,320원</span>
    </div>
  </div>
</section>
<div class="wrap">
  <section class="calc" aria-labelledby="calc-title">
    <div class="calc-head">
      <div>
        <h2 id="calc-title">주휴수당 계산</h2>
        <p>주 40시간 미만은 근로시간에 비례해 주휴시간을 계산합니다.</p>
      </div>
      <span class="badge">무료 · 회원가입 없음</span>
    </div>
    <div class="calc-body">
      <form class="calc-form" data-calc="weekly-holiday" data-result="wh-result">
        <div class="field-grid">
          <div class="field full">
            <label for="wh-hourly">시급</label>
            <div class="input-unit">
              <input id="wh-hourly" name="hourlyWage" type="text" inputmode="numeric" data-money value="10,320" autocomplete="off">
              <span class="unit">원</span>
            </div>
            <span class="hint">2026년 최저임금은 10,320원입니다.</span>
          </div>
          <div class="field">
            <label for="wh-weekly">주 소정근로시간</label>
            <div class="input-unit">
              <input id="wh-weekly" name="weeklyHours" type="number" min="1" max="68" step="0.5" value="20" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field">
            <label for="wh-daily">1일 소정근로시간</label>
            <div class="input-unit">
              <input id="wh-daily" name="dailyHours" type="number" min="1" max="12" step="0.5" value="8" inputmode="decimal">
              <span class="unit">시간</span>
            </div>
          </div>
          <div class="field full">
            <label for="wh-attended">1주 개근 여부</label>
            <select id="wh-attended" name="attended">
              <option value="yes" selected>개근했다</option>
              <option value="no">결근이 있었다</option>
            </select>
            <span class="hint">지각과 조퇴는 개근에 영향을 주지 않습니다. 결근이 있으면 주휴수당이 발생하지 않습니다.</span>
          </div>
        </div>
        <p class="form-note">주휴수당은 5인 미만 사업장에도 적용됩니다. 입력값은 브라우저 안에서만 계산됩니다.</p>
      </form>
      <div class="calc-result">
        <div id="wh-result" aria-live="polite"></div>
        <div class="calc-actions" data-actions="weekly-holiday">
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
      <h2>주휴수당 지급 조건</h2>
      <p>주휴수당은 근로기준법 제55조와 시행령 제30조에 따라, 1주 동안 정해진 근로일을 모두 출근한 근로자에게 하루치 임금을 더 주는 제도입니다. 다음 두 가지를 모두 채워야 합니다.</p>
      <ul>
        <li><strong>주 소정근로시간 15시간 이상</strong>: 1주 계약 근로시간이 15시간 미만이면 주휴수당 대상이 아닙니다.</li>
        <li><strong>1주 소정근로일 개근</strong>: 계약한 근로일을 모두 출근해야 합니다. 지각이나 조퇴는 개근을 깨지 않지만, 결근이 있으면 그 주의 주휴수당은 발생하지 않습니다.</li>
      </ul>
      <p>주휴수당은 5인 이상 사업장에만 적용되는 규정이 아닙니다. 5인 미만 사업장, 편의점, 카페 같은 소규모 사업장의 아르바이트생에게도 똑같이 적용됩니다. 지급하지 않으면 임금 체불이 될 수 있습니다.</p>

      <h2>주휴수당 계산 공식</h2>
      <div class="formula">주 40시간 이상: 1일 소정근로시간 × 시급<br>주 40시간 미만: (주 소정근로시간 ÷ 40) × 8 × 시급</div>
      <p>주 40시간 이상 근무하면 하루 8시간분을 받습니다. 주 40시간 미만이면 근무시간에 비례해 주휴시간이 줄어듭니다. 주 20시간 근무자는 20 ÷ 40 × 8 = 4시간분, 주 30시간 근무자는 6시간분을 받습니다. 1일 소정근로시간이 8시간이 아닌 단시간 근로자는 그 시간을 기준으로 계산합니다.</p>
      <div class="example">
        <p>계산 예시: 시급 10,320원, 주 20시간 근무</p>
        <p>주휴시간 20 ÷ 40 × 8 = 4시간<br>
        주휴수당 4 × 10,320 = 41,280원(1주)<br>
        월 환산 41,280 × 4.3452 = 179,371원</p>
      </div>
      <p>주 40시간 근무자라면 8 × 10,320 = 82,560원이 1주 주휴수당이고, 월 환산으로는 약 358,743원입니다. 월급제 근로자는 월급에 주휴수당이 이미 포함된 경우가 많으므로, 급여명세서에서 기본급과 주휴수당 항목을 나눠 확인하세요.</p>

      <h2>월 환산은 왜 4.345주를 곱하나</h2>
      <p>1년은 365일이고 이를 7일로 나누면 52.14주입니다. 12개월로 나누면 한 달 평균 4.345주가 됩니다. 그래서 주급을 월 단위로 바꿀 때 4.345를 곱합니다. 209시간도 같은 원리로, 주 48시간(40시간 + 주휴 8시간)에 4.345를 곱해 208.57시간을 반올림한 값입니다.</p>

      <h2>결근, 퇴사, 수습 기간은 어떻게 되나</h2>
      <p>결근이 있으면 그 주의 주휴수당은 지급하지 않는 것이 원칙입니다. 다만 회사가 지각·조퇴를 이유로 주휴수당을 빼앗는 것은 개근 기준에 맞지 않습니다. 퇴사하는 주에도 퇴사일까지 소정근로일을 모두 채웠다면 주휴수당이 발생합니다. 수습 기간이라고 해서 주휴수당을 빼는 것은 허용되지 않습니다.</p>
      <p>주휴수당은 시급과 근로시간이 바뀌면 함께 달라집니다. 2026년 최저임금이 10,320원으로 오른 만큼, 기존 시급이 최저임금에 가까웠다면 급여 총액도 함께 확인해 보세요.</p>

      <h2>주휴수당을 포함한 시급 표기</h2>
      <p>구인 공고에 "시급 12,000원, 주휴수당 포함"이라고 적힌 경우가 있습니다. 이때 표시된 시급이 주휴수당까지 포함한 금액인지, 주휴수당을 따로 주는 것인지에 따라 실제 월급과 최저임금 충족 여부가 달라집니다. 포함 여부와 산정 방식은 근로계약서에 명확히 적는 것이 좋습니다.</p>
      <p>최저임금 위반 여부는 주휴수당을 포함한 임금을 월 소정근로시간으로 나눈 금액과 최저임금 10,320원을 비교해 판단합니다. 주 40시간제라면 월급이 2,156,880원 이상인지로 간단히 확인할 수 있습니다. 이보다 낮으면서 주휴수당을 포함한다고 적혀 있다면 주휴수당이 제대로 반영됐는지 따져봐야 합니다.</p>
      <p>근무시간이 매주 달라지는 아르바이트는 4주 동안의 평균 근로시간으로 15시간 이상인지 판단하는 것이 일반적입니다. 한 주만 짧았다고 주휴수당을 모두 빼는 것은 맞지 않습니다.</p>

      <h2>근무 패턴별 주휴수당 표</h2>
      <p>2026년 최저임금 10,320원을 시급으로 넣고 주 소정근로시간만 바꿔 계산한 값입니다. 월 환산은 1주 주휴수당에 1년 평균 주 수 4.3452(365 ÷ 7 ÷ 12)를 곱했습니다.</p>
      <div class="table-scroll">
        <table>
          <thead><tr><th>주 소정근로시간</th><th>1주 주휴시간</th><th class="num">1주 주휴수당</th><th class="num">월 환산</th></tr></thead>
          <tbody>
            <tr><td>15시간</td><td>3시간</td><td class="num">30,960원</td><td class="num">134,529원</td></tr>
            <tr><td>20시간</td><td>4시간</td><td class="num">41,280원</td><td class="num">179,371원</td></tr>
            <tr><td>25시간</td><td>5시간</td><td class="num">51,600원</td><td class="num">224,214원</td></tr>
            <tr><td>30시간</td><td>6시간</td><td class="num">61,920원</td><td class="num">269,057원</td></tr>
            <tr><td>40시간</td><td>8시간</td><td class="num">82,560원</td><td class="num">358,743원</td></tr>
          </tbody>
        </table>
      </div>
      <p>하루 근무시간이 짧아도 계산 원리는 같습니다. 주 3일, 하루 6시간(주 18시간) 근무자는 18 ÷ 40 × 8 = 3.6시간이 주휴시간이 되어 주휴수당은 37,152원입니다. 실제 근무한 시간이 계약 시간보다 많아도 계약서에 적힌 소정근로시간으로 계산하는 것이 원칙이므로, 계약서의 시간과 실제 근무표를 함께 확인해 두세요.</p>

      <h2>지각·조퇴·결근·휴가 처리 구분</h2>
      <div class="table-scroll">
        <table>
          <thead><tr><th>사유</th><th>주휴수당</th><th>실무 처리</th></tr></thead>
          <tbody>
            <tr><td>지각, 조퇴, 외출</td><td>발생</td><td>개근을 깨지 않으므로 주휴수당은 그대로 지급합니다. 늦은 시간만큼 시급을 공제하는 것은 회사 규정에 따릅니다.</td></tr>
            <tr><td>연차휴가 사용</td><td>발생</td><td>연차를 쓴 날은 출근한 것으로 보므로 개근 판단에 영향을 주지 않습니다.</td></tr>
            <tr><td>결근 1일</td><td>그 주 없음</td><td>1주 소정근로일을 채우지 못해 그 주의 주휴수당은 발생하지 않습니다. 다음 주에 다시 개근하면 다시 발생합니다.</td></tr>
            <tr><td>무급 병가, 개인 사정 휴직</td><td>회사 규정에 따름</td><td>취업규칙이 결근으로 보면 그 주의 주휴수당이 빠질 수 있습니다. 규정을 먼저 확인하세요.</td></tr>
            <tr><td>회사 사정에 의한 휴업</td><td>발생</td><td>사용자 귀책으로 일하지 못한 날은 개근에 영향을 주지 않습니다.</td></tr>
          </tbody>
        </table>
      </div>

      <h2>주휴수당을 못 받았을 때 확인 순서</h2>
      <ol>
        <li><strong>근로계약서와 근무표</strong>에서 주 소정근로시간과 근로일을 확인합니다. 구두로만 정했다면 근무표 사진, 문자, 메신저 대화도 자료가 됩니다.</li>
        <li><strong>급여명세서</strong>에 주휴수당 항목이 따로 적혀 있는지 봅니다. 월급제라면 기본급에 포함되어 있을 수 있으므로, 월급이 최저임금 × 월 소정근로시간보다 낮은지부터 비교합니다.</li>
        <li><strong>4주 평균 근로시간</strong>을 직접 계산합니다. 15시간이 넘는데도 주휴수당이 0원이라면 지급 누락을 의심할 수 있습니다.</li>
        <li><strong>사업장에 서면으로</strong> 지급 내역과 산정 기준을 요청합니다. 구두 요청만 반복하면 나중에 근거를 남기기 어렵습니다.</li>
        <li>정리되지 않으면 <strong>관할 고용노동청에 임금 체불 진정</strong>을 넣을 수 있습니다. 임금 채권의 소멸시효는 3년이므로, 오래된 달의 미지급분은 시효가 지나기 전에 정리하는 것이 좋습니다.</li>
      </ol>
      <p>주 15시간 경계에 있는 근무 형태나 결근이 섞인 주의 처리는 <a href="/guides/weekly-holiday-15-hours/">주휴수당 15시간·결근 산정 기준</a> 가이드에서 사례별로 더 자세히 다룹니다.</p>
    </div>
  </section>
</div>
`,
  faq: [
    {
      q: "주 15시간 미만이면 주휴수당을 못 받나요?",
      a: "<p>근로기준법상 주 소정근로시간이 15시간 미만이면 주휴수당 대상이 아닙니다. 매주 근무시간이 달라진다면 4주 평균을 기준으로 판단하는 것이 일반적입니다.</p>"
    },
    {
      q: "알바생도 주휴수당을 받을 수 있나요?",
      a: "<p>네. 주 15시간 이상 일하고 개근했다면 아르바이트생도 받을 수 있습니다. 5인 미만 사업장에도 적용되므로 편의점, 카페 같은 곳도 예외가 아닙니다.</p>"
    },
    {
      q: "결근하면 주휴수당이 사라지나요?",
      a: "<p>1주 소정근로일을 채우지 못하면 그 주의 주휴수당은 발생하지 않습니다. 지각과 조퇴는 개근을 깨지 않지만, 회사 규정에 따라 임금 공제가 있을 수 있습니다.</p>"
    },
    {
      q: "퇴사하는 주에도 주휴수당을 받을 수 있나요?",
      a: "<p>퇴사일까지 소정근로일을 모두 근무했다면 마지막 주의 주휴수당을 받을 수 있습니다. 다음 주에 근무하지 않는다는 이유로 지급하지 않는 것은 잘못된 관행입니다.</p>"
    },
    {
      q: "월급제인데 주휴수당이 따로 표시되지 않아요.",
      a: "<p>월급제는 월급에 주휴수당이 포함된 경우가 많습니다. 다만 월급이 최저임금 × 209시간보다 낮다면 주휴수당이 빠졌을 수 있으므로 급여명세서를 확인해야 합니다.</p>"
    }
  ],
  related: ["ordinary-wage", "overtime", "annual-leave"]
};
