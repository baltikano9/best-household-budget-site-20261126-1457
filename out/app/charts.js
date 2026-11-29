// Drawing helpers: each returns an HTML or SVG string. No data lives here and nothing touches the page.
import { money } from './calc.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

const shortMonth = (label) => label.split(' ')[0];

/** One horizontal bar split into labelled parts: [{ label, value, color }]. */
export function splitBar(parts, ariaLabel) {
  const total = parts.reduce((a, p) => a + Math.max(0, p.value), 0) || 1;
  const cells = parts
    .filter((p) => p.value > 0)
    .map((p) => {
      const w = (p.value / total) * 100;
      const text = w > 9 ? `<span>${esc(p.label)}</span>` : '';
      return `<div class="split-cell" style="width:${w.toFixed(2)}%;background:${p.color}" title="${esc(p.label)}: ${money(p.value)}">${text}</div>`;
    })
    .join('');
  return `<div class="split-bar" role="img" aria-label="${esc(ariaLabel)}">${cells}</div>`;
}

/** Donut of the groups, with the centre showing the total. */
export function donut(slices, centreTop, centreBottom) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const rings = slices
    .map((s) => {
      const len = (s.value / total) * c;
      const ring = `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${s.color}" stroke-width="30" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 100 100)"><title>${esc(s.label)}: ${money(s.value)}</title></circle>`;
      offset += len;
      return ring;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 200 200" role="img" aria-label="Share of the monthly plan by group">${rings}
    <text x="100" y="98" text-anchor="middle" class="donut-top">${esc(centreTop)}</text>
    <text x="100" y="118" text-anchor="middle" class="donut-bottom">${esc(centreBottom)}</text></svg>`;
}

/** Twelve months: stacked columns (fixed, variable, savings) and an income marker. months = allMonths(). */
export function trendChart(months, selected = -1) {
  const W = 760;
  const H = 320;
  const pad = { l: 52, r: 12, t: 16, b: 34 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const top = Math.ceil(Math.max(...months.map((m) => Math.max(m.income, m.spending + m.savings))) / 2000) * 2000;
  const y = (v) => pad.t + innerH - (v / top) * innerH;
  const step = innerW / months.length;
  const bw = step * 0.62;
  let grid = '';
  for (let v = 0; v <= top; v += 2000) {
    grid += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" class="axis">${v === 0 ? '0' : v / 1000 + 'k'}</text>`;
  }
  const cols = months
    .map((m, i) => {
      const x = pad.l + step * i + (step - bw) / 2;
      const fy = y(m.fixed);
      const vy = y(m.fixed + m.variable);
      const sy = y(m.fixed + m.variable + m.savings);
      const incomeY = y(m.income);
      const tip = `${m.month}: income ${money(m.income)}, fixed ${money(m.fixed)}, variable ${money(m.variable)}, savings ${money(m.savings)}`;
      const hl = i === selected ? `<rect x="${x - 4}" y="${pad.t}" width="${bw + 8}" height="${innerH}" class="col-hl"/>` : '';
      return `<a href="#/year/${i}" class="col" aria-label="${esc(tip)}"><title>${esc(tip)}</title>${hl}
        <rect x="${x}" y="${fy}" width="${bw}" height="${y(0) - fy}" fill="#1f4a3d"/>
        <rect x="${x}" y="${vy}" width="${bw}" height="${fy - vy}" fill="#c98a12"/>
        <rect x="${x}" y="${sy}" width="${bw}" height="${vy - sy}" fill="#1f8a7e"/>
        <line x1="${x - 3}" x2="${x + bw + 3}" y1="${incomeY}" y2="${incomeY}" class="income-tick"/>
        <text x="${x + bw / 2}" y="${H - 12}" text-anchor="middle" class="axis">${esc(shortMonth(m.month))}</text></a>`;
    })
    .join('');
  return `<svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Twelve months of money in and money out">${grid}${cols}</svg>
    <ul class="legend"><li><i style="background:#1f4a3d"></i>Fixed</li><li><i style="background:#c98a12"></i>Variable</li><li><i style="background:#1f8a7e"></i>Savings</li><li><i class="tick"></i>Money in</li></ul>`;
}

/** Tiny line of twelve values with a dashed budget line. */
export function sparkline(values, budget, color) {
  const W = 220;
  const H = 54;
  const lo = Math.min(...values, budget) * 0.9;
  const hi = Math.max(...values, budget) * 1.05;
  const x = (i) => 4 + (i / (values.length - 1)) * (W - 8);
  const y = (v) => H - 4 - ((v - lo) / (hi - lo || 1)) * (H - 8);
  const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Twelve-month trend against a budget of ${money(budget)}">
    <line x1="4" x2="${W - 4}" y1="${y(budget).toFixed(1)}" y2="${y(budget).toFixed(1)}" class="spark-budget"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(values.length - 1).toFixed(1)}" cy="${y(values[values.length - 1]).toFixed(1)}" r="3.6" fill="${color}"/></svg>`;
}

/** A bar that shows spent against budgeted; turns warm when over. */
export function budgetBar(actual, budget, color) {
  const max = Math.max(actual, budget) * 1.08 || 1;
  const over = actual > budget;
  return `<div class="bvb" role="img" aria-label="${money(actual)} of ${money(budget)}">
    <div class="bvb-fill" style="width:${((actual / max) * 100).toFixed(1)}%;background:${over ? '#b8402a' : color}"></div>
    <div class="bvb-mark" style="left:${((budget / max) * 100).toFixed(1)}%"></div></div>`;
}

/** Progress bar for a goal, 0 to 100. */
export function progressBar(pct, color) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.toFixed(0)}"><div style="width:${p.toFixed(1)}%;background:${color}"></div></div>`;
}
