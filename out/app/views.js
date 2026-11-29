// Page renderers: each takes the current state and returns an HTML string for one page.
import { BUDGET } from './data.js';
import { TIPS, ROUTINE, CALENDAR } from './content.js';
import {
  LAST, money, signedMoney, percent, defaultPlan, planTotals, groupTotals, groupById, allMonths,
  budgetVsActual, goalProjection, benchmarkRows,
} from './calc.js';
import { esc, splitBar, donut, trendChart, sparkline, budgetBar, progressBar } from './charts.js';

const TYPE_LABEL = { fixed: 'Fixed', variable: 'Variable', savings: 'Savings' };
const lastMonth = BUDGET.months[LAST];

function pageHead(kicker, title, lead) {
  return `<header class="page-head"><p class="kicker">${esc(kicker)}</p><h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p></header>`;
}

const exampleNote = `<p class="example-note"><b>Example household.</b> ${esc(BUDGET.household.name)} is invented for this site, with the assumptions listed on the <a href="#/benchmarks">Sources page</a>. Published averages are checked and sourced there too.</p>`;

function varianceTag(diff) {
  if (diff === 0) return '<b class="flat">on plan</b>';
  return `<b class="${diff > 0 ? 'over' : 'under'}">${signedMoney(diff)}</b>`;
}

/* ---------- Overview ---------- */
export function overviewView() {
  const plan = defaultPlan();
  const t = planTotals(plan);
  const months = allMonths();
  const oct = months[LAST];
  const yearLeft = months.reduce((a, m) => a + m.leftover, 0);
  const groups = groupTotals(plan);
  const rows = budgetVsActual().filter((r) => r.category.type !== 'savings');
  const movers = [...rows].sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)).slice(0, 5);
  const planBar = splitBar([
    { label: 'Fixed costs', value: t.fixed, color: '#1f4a3d' },
    { label: 'Variable spending', value: t.variable, color: '#c98a12' },
    { label: 'Savings', value: t.savings, color: '#1f8a7e' },
  ], `Plan: fixed ${money(t.fixed)}, variable ${money(t.variable)}, savings ${money(t.savings)}`);

  return `${pageHead(`${BUDGET.planMonth} plan · ${BUDGET.household.name}`, 'Every dollar of take-home pay has a job', BUDGET.household.summary + ' Money in equals money out, so nothing is left unassigned.')}
  <section class="card equation" aria-label="Monthly plan equation">
    <div class="eq-term"><small>Take-home pay</small><strong>${money(t.income)}</strong></div>
    <span class="eq-sign">=</span>
    <div class="eq-term"><small><i style="background:#1f4a3d"></i>Fixed costs</small><strong>${money(t.fixed)}</strong></div>
    <span class="eq-sign">+</span>
    <div class="eq-term"><small><i style="background:#c98a12"></i>Variable spending</small><strong>${money(t.variable)}</strong></div>
    <span class="eq-sign">+</span>
    <div class="eq-term"><small><i style="background:#1f8a7e"></i>Savings</small><strong>${money(t.savings)}</strong></div>
    ${planBar}
    <p class="eq-foot">Left unassigned: <b>${money(t.unassigned)}</b>. <a href="#/planner">Change the plan</a></p>
  </section>

  <section class="kpis" aria-label="Key figures">
    <article class="kpi"><small>Savings rate</small><strong>${percent(t.savingsRate)}</strong><span>of take-home pay goes to savings goals</span></article>
    <article class="kpi"><small>Fixed share</small><strong>${percent(t.fixedShare)}</strong><span>of take-home pay is already committed</span></article>
    <article class="kpi"><small>${esc(lastMonth)} spending</small><strong>${money(oct.spending)}</strong><span>${varianceTag(oct.spending - t.spending)} against a ${money(t.spending)} plan</span></article>
    <article class="kpi"><small>12-month cushion</small><strong>${signedMoney(yearLeft)}</strong><span>money in minus spending and savings, Nov to Oct</span></article>
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Twelve months in and out</h2>
      <p class="muted">Columns are what left the account; the tick is what came in. Select a month for its detail.</p>
      ${trendChart(months)}
    </section>
    <section class="card">
      <h2>Where the plan goes</h2>
      <div class="donut-wrap">${donut(groups.map((g) => ({ label: g.group.label, value: g.amount, color: g.group.color })), money(t.income), 'per month')}
      <ul class="group-list">${groups.map((g) => `<li><i style="background:${g.group.color}"></i><span>${esc(g.group.label)}</span><b>${money(g.amount)}</b><em>${percent((g.amount / t.income) * 100, 0)}</em></li>`).join('')}</ul></div>
    </section>
  </div>

  <section class="card">
    <h2>${esc(lastMonth)}: the five biggest differences from plan</h2>
    <ul class="mover-list">${movers.map((r) => `<li><span class="dot" style="background:${groupById(r.category.group).color}"></span><span class="mover-name">${esc(r.category.label)}</span><span class="mover-num">${money(r.actual)} <small>vs ${money(r.budget)}</small></span>${varianceTag(r.diff)}</li>`).join('')}</ul>
    <p><a href="#/categories">See every category</a></p>
  </section>

  <section class="tiles" aria-label="Go to">
    <a class="tile" href="#/categories"><b>Categories</b><span>Budget against actual, line by line</span></a>
    <a class="tile" href="#/planner"><b>Planner</b><span>Edit amounts and watch the totals</span></a>
    <a class="tile" href="#/year"><b>12 months</b><span>Month-by-month results</span></a>
    <a class="tile" href="#/goals"><b>Goals</b><span>Five savings goals with finish dates</span></a>
    <a class="tile" href="#/benchmarks"><b>Sources</b><span>Published averages and where they came from</span></a>
    <a class="tile" href="#/tips"><b>Tips</b><span>Habits, a routine and a bill calendar</span></a>
  </section>
  ${exampleNote}`;
}

/* ---------- Categories ---------- */
function categoryCard(r) {
  const c = r.category;
  const g = groupById(c.group);
  const isSavings = c.type === 'savings';
  return `<article class="cat" data-type="${c.type}">
    <header><span class="dot" style="background:${g.color}"></span><h3>${esc(c.label)}</h3><span class="tag tag-${c.type}">${TYPE_LABEL[c.type]}</span></header>
    <div class="cat-nums">
      <div><small>Budget</small><b>${money(r.budget)}</b></div>
      <div><small>${esc(lastMonth)}</small><b>${money(r.actual)}</b></div>
      <div><small>${isSavings ? 'Transfer' : 'Variance'}</small>${isSavings ? '<b class="flat">on plan</b>' : varianceTag(r.diff)}</div>
    </div>
    ${budgetBar(r.actual, r.budget, g.color)}
    <div class="cat-foot">${sparkline(c.monthly, c.budget, g.color)}<div><small>12-month average</small><b>${money(r.average)}</b></div></div>
    <p class="cat-note">${esc(c.note)}</p>
  </article>`;
}

export function categoriesView(state) {
  const filter = state.catFilter;
  const sort = state.catSort;
  let rows = budgetVsActual();
  if (filter !== 'all') rows = rows.filter((r) => r.category.type === filter);
  if (sort === 'budget') rows = [...rows].sort((a, b) => b.budget - a.budget);
  if (sort === 'variance') rows = [...rows].sort((a, b) => b.diff - a.diff);
  const chip = (id, label) => `<button type="button" class="chip" data-filter="${id}" aria-pressed="${filter === id}">${label}</button>`;
  const shown = rows.reduce((a, r) => a + r.budget, 0);
  const shownActual = rows.reduce((a, r) => a + r.actual, 0);
  return `${pageHead('Categories', 'Budget against what really happened', `Each line shows the plan, ${lastMonth}’s actual, and the twelve-month path with a dashed budget line.`)}
  <div class="toolbar">
    <div class="chips" role="group" aria-label="Show">${chip('all', 'All')}${chip('fixed', 'Fixed')}${chip('variable', 'Variable')}${chip('savings', 'Savings')}</div>
    <label class="select">Sort by
      <select id="cat-sort"><option value="default"${sort === 'default' ? ' selected' : ''}>Budget order</option><option value="budget"${sort === 'budget' ? ' selected' : ''}>Largest budget</option><option value="variance"${sort === 'variance' ? ' selected' : ''}>Most over plan first</option></select>
    </label>
  </div>
  <p class="toolbar-total" aria-live="polite">${rows.length} lines shown: budget <b>${money(shown)}</b>, ${esc(lastMonth)} actual <b>${money(shownActual)}</b></p>
  <div class="cat-grid">${rows.map(categoryCard).join('')}</div>
  ${exampleNote}`;
}

/* ---------- Planner ---------- */
export function plannerSummaryHtml(plan) {
  const t = planTotals(plan);
  const balanced = t.unassigned === 0;
  const status = balanced
    ? '<p class="status ok">Balanced: every dollar has a job.</p>'
    : t.unassigned > 0
      ? `<p class="status warn">${money(t.unassigned)} is still unassigned. Give it a job below.</p>`
      : `<p class="status bad">Over by ${money(-t.unassigned)}. Trim a line or raise income.</p>`;
  const bar = splitBar([
    { label: 'Fixed', value: t.fixed, color: '#1f4a3d' },
    { label: 'Variable', value: t.variable, color: '#c98a12' },
    { label: 'Savings', value: t.savings, color: '#1f8a7e' },
    { label: 'Unassigned', value: Math.max(0, t.unassigned), color: '#9aa39e' },
  ], 'Where take-home pay goes');
  return `${status}${bar}
  <dl class="sum-list">
    <div><dt>Take-home pay</dt><dd>${money(t.income)}</dd></div>
    <div><dt>Fixed costs</dt><dd>${money(t.fixed)}</dd></div>
    <div><dt>Variable spending</dt><dd>${money(t.variable)}</dd></div>
    <div><dt>Savings</dt><dd>${money(t.savings)}</dd></div>
    <div class="total"><dt>Unassigned</dt><dd class="${balanced ? 'flat' : t.unassigned > 0 ? 'warn-text' : 'over'}">${signedMoney(t.unassigned).replace('+', '')}</dd></div>
  </dl>
  <p class="rates">Savings rate <b>${percent(t.savingsRate)}</b> · Fixed share <b>${percent(t.fixedShare)}</b></p>`;
}

export function plannerView(state) {
  const plan = state.plan;
  const blocks = ['fixed', 'variable', 'savings'].map((type) => {
    const rows = BUDGET.categories.filter((c) => c.type === type).map((c) => {
      const g = groupById(c.group);
      return `<div class="plan-row"><label for="plan-${c.id}"><span class="dot" style="background:${g.color}"></span>${esc(c.label)}</label>
        <div class="plan-input"><span aria-hidden="true">$</span><input id="plan-${c.id}" data-plan="${c.id}" type="number" inputmode="numeric" min="0" step="5" value="${plan[c.id]}"></div>
        <span class="plan-diff" id="diff-${c.id}">${diffText(plan[c.id], c.budget)}</span></div>`;
    }).join('');
    return `<section class="card"><h2>${TYPE_LABEL[type]} ${type === 'savings' ? 'transfers' : 'costs'}</h2>${rows}</section>`;
  }).join('');
  return `${pageHead('Planner', `Plan ${BUDGET.planMonth}, then see if it balances`, 'Edit any amount. The totals on the right update at once and your changes are kept in this browser.')}
  <div class="planner">
    <div class="planner-main">
      <section class="card"><h2>Money in</h2>
        <div class="plan-row"><label for="plan-income">Take-home pay for the month</label>
          <div class="plan-input"><span aria-hidden="true">$</span><input id="plan-income" data-plan="__income" type="number" inputmode="numeric" min="0" step="50" value="${plan.__income}"></div>
          <span class="plan-diff" id="diff-__income">${diffText(plan.__income, defaultPlan().__income)}</span></div>
      </section>
      ${blocks}
    </div>
    <aside class="planner-side card" aria-label="Plan totals">
      <h2>Plan totals</h2>
      <div id="planner-summary" aria-live="polite">${plannerSummaryHtml(plan)}</div>
      <div class="btn-row">
        <button type="button" class="btn" data-action="plan-reset">Reset to the budget</button>
        <button type="button" class="btn" data-action="plan-average">Use 12-month averages</button>
        <button type="button" class="btn" data-action="plan-trim">Trim variable by 10%</button>
        <button type="button" class="btn btn-main" data-action="plan-fill">Send what is left to the emergency fund</button>
      </div>
    </aside>
  </div>`;
}

export function diffText(value, base) {
  const d = (Number(value) || 0) - base;
  return d === 0 ? 'same as budget' : `${signedMoney(d)} vs budget`;
}

/* ---------- Twelve months ---------- */
export function yearView(state) {
  const months = allMonths();
  const sel = state.month;
  const m = months[sel];
  const rowsOf = BUDGET.categories.map((c) => ({ c, v: c.monthly[sel], diff: c.monthly[sel] - c.budget }));
  const note = BUDGET.incomeNotes[sel] ? ` ${BUDGET.incomeNotes[sel]}` : '';
  const total = months.reduce((a, x) => ({ income: a.income + x.income, spending: a.spending + x.spending, savings: a.savings + x.savings, leftover: a.leftover + x.leftover }), { income: 0, spending: 0, savings: 0, leftover: 0 });
  return `${pageHead('12 months', 'A year of the same budget', `Nov 2025 to Oct 2026. Money in always equals spending plus savings plus what moved in or out of the checking cushion.`)}
  <section class="card">${trendChart(months, sel)}</section>
  <div class="two-col">
    <section class="card">
      <h2>Month by month</h2>
      <div class="table-wrap"><table class="grid-table">
        <thead><tr><th>Month</th><th>In</th><th>Spent</th><th>Saved</th><th>Cushion</th></tr></thead>
        <tbody>${months.map((x, i) => `<tr${i === sel ? ' class="sel"' : ''}><th scope="row"><a href="#/year/${i}">${esc(x.month)}</a></th><td>${money(x.income)}</td><td>${money(x.spending)}</td><td>${money(x.savings)}</td><td class="${x.leftover < 0 ? 'over' : 'under'}">${signedMoney(x.leftover)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row">Year</th><td>${money(total.income)}</td><td>${money(total.spending)}</td><td>${money(total.savings)}</td><td>${signedMoney(total.leftover)}</td></tr></tfoot>
      </table></div>
    </section>
    <section class="card">
      <h2>${esc(m.month)} in detail</h2>
      <p class="muted">Money in ${money(m.income)} = spending ${money(m.spending)} + savings ${money(m.savings)} ${m.leftover < 0 ? `− ${money(-m.leftover)} taken from` : `+ ${money(m.leftover)} added to`} the checking cushion.${esc(note)}</p>
      <div class="month-nav"><a class="btn" href="#/year/${Math.max(0, sel - 1)}" aria-label="Previous month">‹ Prev</a><a class="btn" href="#/year/${Math.min(LAST, sel + 1)}" aria-label="Next month">Next ›</a></div>
      <ul class="month-list">${rowsOf.map((r) => `<li><span class="dot" style="background:${groupById(r.c.group).color}"></span><span>${esc(r.c.label)}</span><b>${money(r.v)}</b>${r.c.type === 'savings' ? '<em class="flat">autopay</em>' : varianceTag(r.diff)}</li>`).join('')}</ul>
    </section>
  </div>`;
}

/* ---------- Goals ---------- */
export function goalCard(goal, monthly) {
  const cat = BUDGET.categories.find((c) => c.id === goal.category);
  const g = groupById(cat.group);
  const pct = (goal.saved / goal.target) * 100;
  return `<article class="goal" data-goal="${goal.id}">
    <header><h3>${esc(goal.label)}</h3><span class="goal-due">Due: ${esc(goal.due)}</span></header>
    <p class="goal-money"><b>${money(goal.saved)}</b> of ${money(goal.target)} <span>(${percent(pct, 0)})</span></p>
    ${progressBar(pct, g.color)}
    <p class="goal-why">${esc(goal.why)}</p>
    <label class="goal-input">What if I save <span class="plan-input"><span aria-hidden="true">$</span><input type="number" inputmode="numeric" min="0" step="25" value="${monthly}" data-goal-input="${goal.id}"></span> a month?</label>
    <p class="goal-result" id="goal-result-${goal.id}">${goalResultText(goal, monthly)}</p>
    <p class="goal-how">${esc(goal.how)}</p>
  </article>`;
}

export function goalResultText(goal, monthly) {
  const p = goalProjection(goal, monthly);
  if (p.months === 0) return '<b>Goal reached.</b>';
  if (!Number.isFinite(p.months)) return `Needs ${money(p.remaining)} more. <b>Add a monthly amount to see a finish date.</b>`;
  return `Needs ${money(p.remaining)} more: <b>${p.label}</b> at ${money(monthly)} a month.`;
}

export function goalsView(state) {
  const totalSaved = BUDGET.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = BUDGET.goals.reduce((a, g) => a + g.target, 0);
  const monthly = BUDGET.goals.reduce((a, g) => a + g.monthly, 0);
  return `${pageHead('Goals', 'Five goals, each with a finish line', 'Balances are at the end of Oct 2026. Change the monthly amount on any card to see how the finish date moves.')}
  <section class="kpis">
    <article class="kpi"><small>Saved across goals</small><strong>${money(totalSaved)}</strong><span>of ${money(totalTarget)} in targets</span></article>
    <article class="kpi"><small>Planned each month</small><strong>${money(monthly)}</strong><span>moved by autopay</span></article>
    <article class="kpi"><small>Closest to done</small><strong>${esc(BUDGET.goals[1].label)}</strong><span>two transfers from complete</span></article>
  </section>
  <div class="goal-grid">${BUDGET.goals.map((g) => goalCard(g, state.goalMonthly[g.id] ?? g.monthly)).join('')}</div>`;
}

/* ---------- Sources and benchmarks ---------- */
export function benchmarksView() {
  const bls = BUDGET.benchmarks.find((b) => b.id === 'bls-ce-2025');
  const sav = BUDGET.benchmarks.find((b) => b.id === 'eurostat-saving-2025');
  const eu = BUDGET.benchmarks.find((b) => b.id === 'eurostat-shares-2022');
  const rows = benchmarkRows();
  const t = planTotals(defaultPlan());
  const savYears = Object.entries(sav.values);
  const maxShare = Math.max(...eu.shares.map((s) => s.value));
  return `${pageHead('Sources', 'How this household compares with published figures', 'Every published number on this site was read from the source named beside it on 2026-11-29. The household’s own numbers are an example.')}
  <section class="card">
    <h2>US spending shares, 2025</h2>
    <p class="muted">${esc(bls.sourceName)}, published ${esc(bls.published)}. Average annual expenditures were ${money(bls.totals.expenditure)}; average income before taxes was ${money(bls.totals.incomeBeforeTax)}.</p>
    <div class="table-wrap"><table class="grid-table">
      <thead><tr><th>Group</th><th>US share of spending</th><th>Restated without pensions and insurance</th><th>Marlowe plan</th><th>Marlowe share of spending</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th><td>${percent(r.published)}</td><td>${percent(r.restated)}</td><td>${money(r.mine)}</td><td class="${r.mineShare > r.restated ? 'over' : 'under'}">${percent(r.mineShare)}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="muted">How to read it: the published shares include personal insurance and pensions (12.4%), which here come out of pay before take-home. The restated column divides each share by ${(100 - bls.shares.insurancePensions).toFixed(1)} (100 minus ${bls.shares.insurancePensions}) to compare like with like; that division is the site’s own, not the source’s. The household’s share is each group’s plan divided by its ${money(t.spending)} of non-savings spending. ${esc(bls.caveat)}</p>
  </section>

  <div class="two-col">
    <section class="card">
      <h2>EU household saving rate</h2>
      <p class="muted">${esc(sav.sourceName)}. ${esc(sav.published)}.</p>
      <ul class="bar-list">${savYears.map(([y, v]) => `<li><span>${y}</span><div class="bar"><div style="width:${(v / 20) * 100}%;background:#1f8a7e"></div></div><b>${v.toFixed(1)}%</b></li>`).join('')}</ul>
      <p>The example household plans to save <b>${percent(t.savingsRate)}</b> of take-home pay. ${esc(sav.caveat)}</p>
    </section>
    <section class="card">
      <h2>EU spending by purpose, ${eu.year}</h2>
      <p class="muted">${esc(eu.sourceName)}. ${esc(eu.published)}.</p>
      <ul class="bar-list">${eu.shares.map((s) => `<li class="long"><span>${esc(s.label)}</span><div class="bar"><div style="width:${(s.value / maxShare) * 100}%;background:#3b6a8f"></div></div><b>${s.value.toFixed(1)}%</b></li>`).join('')}</ul>
      <p class="muted">${esc(eu.caveat)}</p>
    </section>
  </div>

  <section class="card">
    <h2>Check log</h2>
    <p class="muted">Each figure above, with the source read, the year it describes and when it was checked.</p>
    <div class="table-wrap"><table class="grid-table log">
      <thead><tr><th>Figure</th><th>Source</th><th>Year</th><th>Checked</th></tr></thead>
      <tbody>${BUDGET.benchmarks.map((b) => `<tr><th scope="row">${esc(b.title)}<br><small>${esc(b.unit)}</small></th><td>${esc(b.sourceName)}<br><code>${esc(b.sourceUrl)}</code></td><td>${b.year}</td><td>${esc(b.checkedAt)}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>

  <section class="card">
    <h2>The example household’s assumptions</h2>
    <ul class="plain">${BUDGET.household.assumptions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
  </section>`;
}

/* ---------- Tips ---------- */
export function tipsView(state) {
  const done = state.routineDone;
  return `${pageHead('Tips', 'Habits that keep a budget alive', 'Short, practical, and each one points to the tool on this site that helps.')}
  <div class="tip-grid">${TIPS.map((t) => `<article class="tip"><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p><p class="try"><b>Try it:</b> ${esc(t.tryIt)} <a href="${t.link}">Open</a></p></article>`).join('')}</div>
  <section class="card">
    <h2>Your money routine</h2>
    <p class="muted" id="routine-count" aria-live="polite">${routineCount(done)}</p>
    <ul class="check-list">${ROUTINE.map((r) => `<li><label><input type="checkbox" data-routine="${r.id}"${done.includes(r.id) ? ' checked' : ''}><span><b>${esc(r.when)}</b> ${esc(r.task)}</span></label></li>`).join('')}</ul>
  </section>
  <section class="card">
    <h2>Bill and planning calendar</h2>
    <div class="cal-grid">${CALENDAR.map((c) => `<div class="cal"><h3>${esc(c.month)}</h3><ul>${c.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
  </section>`;
}

export function routineCount(done) {
  return `${done.length} of ${ROUTINE.length} routine steps ticked this month.`;
}
