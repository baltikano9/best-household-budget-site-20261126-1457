// Budget arithmetic only: no DOM, no drawing. Every total the site shows is computed here.
import { BUDGET } from './data.js';

export const LAST = BUDGET.months.length - 1;

const sum = (list) => list.reduce((a, b) => a + b, 0);

export const money = (n) => (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
export const signedMoney = (n) => (n > 0 ? '+' : n < 0 ? '-' : '') + '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
export const percent = (n, digits = 1) => n.toFixed(digits) + '%';

export const categoryById = (id) => BUDGET.categories.find((c) => c.id === id);
export const groupById = (id) => BUDGET.groups.find((g) => g.id === id);

export const baseIncome = () => sum(BUDGET.income.map((i) => i.monthly));

/** Planned amounts as an object { categoryId: amount } taken from the budget lines. */
export function defaultPlan() {
  const plan = { __income: baseIncome() };
  for (const c of BUDGET.categories) plan[c.id] = c.budget;
  return plan;
}

/** Totals for a plan: income, fixed, variable, savings, what is left to assign, and rates. */
export function planTotals(plan) {
  const byType = { fixed: 0, variable: 0, savings: 0 };
  for (const c of BUDGET.categories) byType[c.type] += Number(plan[c.id]) || 0;
  const income = Number(plan.__income) || 0;
  const spending = byType.fixed + byType.variable;
  const unassigned = income - spending - byType.savings;
  return {
    income,
    fixed: byType.fixed,
    variable: byType.variable,
    spending,
    savings: byType.savings,
    unassigned,
    savingsRate: income > 0 ? (byType.savings / income) * 100 : 0,
    fixedShare: income > 0 ? (byType.fixed / income) * 100 : 0,
  };
}

/** Per-group totals of a plan, in the order of BUDGET.groups. */
export function groupTotals(plan) {
  return BUDGET.groups.map((g) => {
    const cats = BUDGET.categories.filter((c) => c.group === g.id);
    return { group: g, amount: sum(cats.map((c) => Number(plan[c.id]) || 0)) };
  });
}

/** Actual figures for month index m (0 to 11): spending, savings transfers and what was left over. */
export function monthActual(m) {
  let fixed = 0;
  let variable = 0;
  let savings = 0;
  for (const c of BUDGET.categories) {
    const v = c.monthly[m];
    if (c.type === 'fixed') fixed += v;
    else if (c.type === 'variable') variable += v;
    else savings += v;
  }
  const income = BUDGET.incomeActual[m];
  const spending = fixed + variable;
  return { month: BUDGET.months[m], income, fixed, variable, spending, savings, leftover: income - spending - savings };
}

export const allMonths = () => BUDGET.months.map((_, m) => monthActual(m));

/** Average of one category over the twelve months. */
export const categoryAverage = (c) => sum(c.monthly) / c.monthly.length;

/** Budget versus the last closed month, per category. */
export function budgetVsActual(m = LAST) {
  return BUDGET.categories.map((c) => ({
    category: c,
    budget: c.budget,
    actual: c.monthly[m],
    diff: c.monthly[m] - c.budget,
    average: categoryAverage(c),
  }));
}

/** What a goal needs: months left at a given monthly amount, and a finish label. */
export function goalProjection(goal, monthly) {
  const remaining = Math.max(0, goal.target - goal.saved);
  if (remaining === 0) return { remaining, months: 0, label: 'Reached' };
  if (monthly <= 0) return { remaining, months: Infinity, label: 'Never at 0 a month' };
  const months = Math.ceil(remaining / monthly);
  return { remaining, months, label: months === 1 ? '1 month left' : months >= 24 ? `${(months / 12).toFixed(1)} years left` : `${months} months left` };
}

/** Published US spending shares restated against spending without pensions and insurance. */
export function benchmarkRows() {
  const bls = BUDGET.benchmarks.find((b) => b.id === 'bls-ce-2025');
  const comparable = 100 - bls.shares.insurancePensions;
  const plan = defaultPlan();
  const totals = planTotals(plan);
  const keys = [
    ['housing', 'Housing'],
    ['food', 'Food'],
    ['transportation', 'Transportation'],
    ['healthcare', 'Healthcare'],
    ['entertainment', 'Entertainment'],
  ];
  return keys.map(([key, label]) => {
    const mine = sum(BUDGET.categories.filter((c) => c.bls === key && c.type !== 'savings').map((c) => c.budget));
    return {
      key,
      label,
      mine,
      mineShare: (mine / totals.spending) * 100,
      published: bls.shares[key],
      restated: (bls.shares[key] / comparable) * 100,
    };
  });
}

/** Checks the example household adds up. Returns a list of problems (empty when it is sound). */
export function auditBudget() {
  const problems = [];
  const t = planTotals(defaultPlan());
  if (t.unassigned !== 0) problems.push(`Plan leaves ${t.unassigned} unassigned.`);
  for (const c of BUDGET.categories) if (c.monthly.length !== 12) problems.push(`${c.id} has ${c.monthly.length} months.`);
  if (BUDGET.incomeActual.length !== 12) problems.push('Income months are not 12.');
  return problems;
}
