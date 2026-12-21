// 사이트 기본 설정. 도메인을 바꾸면 SITE_URL 환경변수만 넘기면 된다.
// 예: SITE_URL=https://sudangnote.com npm run build
const rawUrl = process.env.SITE_URL || "https://sudangcalc.com";

export const SITE = {
  name: "수당계산소",
  nameEn: "Sudang Calc",
  url: rawUrl.replace(/\/+$/, ""),
  lang: "ko",
  description:
    "통상임금, 연차수당, 야간·연장·휴일수당, 주휴수당과 프리랜서 3.3% 원천징수를 2026년 기준으로 계산하는 무료 계산기.",
  email: "dawith0ai@gmail.com",
  adsenseClient: "ca-pub-1665352834716057",
  adsTxt: "google.com, pub-1665352834716057, DIRECT, f08c47fec0942fa0",
  minimumWage2026: 10320,
  minimumWage2026Monthly: 2156880,
  updated: "2026-12-21",
  nextReview: "2027-01-15"
};
