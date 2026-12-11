import { page as home } from "./home.js";
import { page as ordinaryWage } from "./tools/ordinary-wage.js";
import { page as annualLeave } from "./tools/annual-leave.js";
import { page as overtime } from "./tools/overtime.js";
import { page as weeklyHoliday } from "./tools/weekly-holiday.js";
import { page as freelance } from "./tools/freelance.js";
import { page as businessIncome } from "./tools/business-income.js";
import { page as otherIncome } from "./tools/other-income.js";
import { page as comprehensiveWage } from "./tools/comprehensive-wage.js";
import { page as shiftAllowance } from "./tools/shift-allowance.js";
import { page as tracker } from "./tools/tracker.js";
import { page as about } from "./about.js";
import { page as contact } from "./contact.js";
import { page as privacy } from "./privacy.js";
import { page as terms } from "./terms.js";
import { page as guidesIndex } from "./guides/index.js";
import { page as guideOvertime } from "./guides/overtime-rates.js";
import { page as guide209 } from "./guides/209-hours.js";
import { page as guideFive } from "./guides/five-or-more.js";
import { page as guide33 } from "./guides/3-3-vs-8-8.js";

export const tools = [
  ordinaryWage,
  annualLeave,
  overtime,
  weeklyHoliday,
  freelance,
  businessIncome,
  otherIncome,
  comprehensiveWage,
  shiftAllowance
];

export const guides = [guideOvertime, guide209, guideFive, guide33];

export const pages = [home, ...tools, tracker, ...guides, guidesIndex, about, contact, privacy, terms];
