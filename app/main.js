// Entry point: keeps the page state, reads the hash route, draws the right view and wires the controls.
import { BUDGET } from './data.js';
import { LAST, defaultPlan, planTotals, categoryAverage } from './calc.js';
import {
  overviewView, categoriesView, plannerView, plannerSummaryHtml, diffText, yearView, goalsView, goalResultText,
  benchmarksView, tipsView, routineCount,
} from './views.js';

const STORE_KEY = 'tallyhouse-state-v1';
const view = document.getElementById('view');

const state = {
  plan: defaultPlan(),
  catFilter: 'all',
  catSort: 'default',
  month: LAST,
  goalMonthly: {},
  routineDone: [],
};

/* ---------- Saved choices (kept in this browser only) ---------- */
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (!saved) return;
    if (saved.plan) state.plan = { ...state.plan, ...saved.plan };
    if (saved.goalMonthly) state.goalMonthly = saved.goalMonthly;
    if (Array.isArray(saved.routineDone)) state.routineDone = saved.routineDone;
  } catch {
    // Storage may be blocked or hold something unreadable: start from the budget.
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ plan: state.plan, goalMonthly: state.goalMonthly, routineDone: state.routineDone }));
  } catch {
    // Saving is a convenience; the page still works without it.
  }
}

/* ---------- Routes ---------- */
const ROUTES = {
  '': { title: 'Overview', draw: overviewView },
  categories: { title: 'Categories', draw: categoriesView },
  planner: { title: 'Planner', draw: plannerView },
  year: { title: '12 months', draw: yearView },
  goals: { title: 'Goals', draw: goalsView },
  benchmarks: { title: 'Sources', draw: benchmarksView },
  tips: { title: 'Tips', draw: tipsView },
};

function parseHash() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const name = ROUTES[parts[0]] ? parts[0] : '';
  const arg = parts[1];
  return { name, arg };
}

/** Draws the page for the current hash. Pass keepScroll when only a control inside the page changed. */
function render(keepScroll = false) {
  const { name, arg } = parseHash();
  if (name === 'year') {
    const m = Number(arg);
    state.month = Number.isInteger(m) && m >= 0 && m <= LAST ? m : LAST;
  }
  const route = ROUTES[name];
  view.innerHTML = route.draw(state);
  document.title = `${route.title} · ${BUDGET.siteName} household budget`;
  for (const link of document.querySelectorAll('[data-nav]')) {
    const on = link.dataset.nav === name;
    if (on) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (!keepScroll) window.scrollTo(0, 0);
}

/* ---------- Planner controls ---------- */
function refreshPlanner(changedId) {
  const summary = document.getElementById('planner-summary');
  if (summary) summary.innerHTML = plannerSummaryHtml(state.plan);
  const base = defaultPlan();
  const diff = document.getElementById(`diff-${changedId}`);
  if (diff) diff.textContent = diffText(state.plan[changedId], base[changedId]);
}

function runPlanAction(action) {
  const base = defaultPlan();
  const roundTo5 = (n) => Math.round(n / 5) * 5;
  if (action === 'plan-reset') state.plan = base;
  if (action === 'plan-average') for (const c of BUDGET.categories) state.plan[c.id] = roundTo5(categoryAverage(c));
  if (action === 'plan-trim') for (const c of BUDGET.categories) if (c.type === 'variable') state.plan[c.id] = roundTo5(state.plan[c.id] * 0.9);
  if (action === 'plan-fill') {
    const left = planTotals(state.plan).unassigned;
    if (left > 0) state.plan['s-emergency'] += left;
  }
  saveState();
  render(true);
}

/* ---------- Event wiring (one listener per kind, on the view) ---------- */
view.addEventListener('click', (e) => {
  const filter = e.target.closest('[data-filter]');
  if (filter) {
    state.catFilter = filter.dataset.filter;
    render(true);
    return;
  }
  const action = e.target.closest('[data-action]');
  if (action) runPlanAction(action.dataset.action);
});

view.addEventListener('change', (e) => {
  if (e.target.id === 'cat-sort') {
    state.catSort = e.target.value;
    render(true);
    return;
  }
  if (e.target.dataset.routine) {
    const id = e.target.dataset.routine;
    state.routineDone = e.target.checked ? [...new Set([...state.routineDone, id])] : state.routineDone.filter((x) => x !== id);
    saveState();
    document.getElementById('routine-count').textContent = routineCount(state.routineDone);
  }
});

view.addEventListener('input', (e) => {
  const planId = e.target.dataset.plan;
  if (planId) {
    state.plan[planId] = Math.max(0, Number(e.target.value) || 0);
    saveState();
    refreshPlanner(planId);
    return;
  }
  const goalId = e.target.dataset.goalInput;
  if (goalId) {
    const goal = BUDGET.goals.find((g) => g.id === goalId);
    const monthly = Math.max(0, Number(e.target.value) || 0);
    state.goalMonthly[goalId] = monthly;
    saveState();
    document.getElementById(`goal-result-${goalId}`).innerHTML = goalResultText(goal, monthly);
  }
});

window.addEventListener('hashchange', () => render());
loadState();
render();
