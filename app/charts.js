// DompetKeluarga charts — hand-built SVG, no library.
// donutChart: spending by category (ring segments via stroke-dasharray).
// barsChart: six months of income vs spending (grouped bars).

import { fmtIDR, fmtShort } from './data.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

// Ring chart: one <circle> per category, each drawing its share of the
// circumference as a dash. r=70, circumference 2*PI*70 = 439.82.
export function donutChart(categories) {
  const total = categories.reduce((sum, c) => sum + c.spent, 0);
  const r = 70;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = categories.map((c) => {
    const frac = total === 0 ? 0 : c.spent / total;
    const len = Math.max(0, frac * circ - 1.5); // 1.5px gap between slices
    const dash = `${len.toFixed(1)} ${(circ - len).toFixed(1)}`;
    const el = `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${c.color}" stroke-width="26" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * circ;
    return el;
  }).join('\n      ');

  const legend = categories.map((c) => {
    const pct = total === 0 ? 0 : Math.round((c.spent / total) * 100);
    return `<li><span class="dot" style="background:${c.color}"></span><span class="lg-name">${esc(c.name)}</span><span class="lg-amt">${fmtIDR(c.spent)}</span><span class="lg-pct">${pct}%</span></li>`;
  }).join('\n        ');

  return `<div class="donut-wrap">
    <svg class="donut" viewBox="0 0 200 200" role="img" aria-label="Spending by category">
      <g transform="rotate(-90 100 100)">
      ${rings}
      </g>
      <text x="100" y="94" class="donut-total" text-anchor="middle">${fmtShort(total)}</text>
      <text x="100" y="114" class="donut-label" text-anchor="middle">spent in Nov</text>
    </svg>
    <ul class="legend">
        ${legend}
    </ul>
  </div>`;
}

// Grouped bars: income (light green) vs spending (dark green) per month.
export function barsChart(history) {
  const W = 560;
  const H = 184;
  const padL = 46;
  const padB = 26;
  const padT = 14;
  const max = Math.max(...history.map((h) => h.income), ...history.map((h) => h.spent));
  const plotH = H - padT - padB;
  const plotW = W - padL - 8;
  const slot = plotW / history.length;
  const barW = 24;

  const grid = [0, 0.5, 1].map((f) => {
    const y = padT + plotH * (1 - f);
    const val = Math.round(max * f);
    const label = val === 0 ? '0' : (val / 1000000).toString().replace('.', ',') + ' jt';
    return `<line x1="${padL}" y1="${y}" x2="${W - 8}" y2="${y}" class="grid" /><text x="${padL - 6}" y="${y + 4}" class="axis" text-anchor="end">${label}</text>`;
  }).join('\n      ');

  const bars = history.map((h, i) => {
    const x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
    const hInc = (h.income / max) * plotH;
    const hSp = (h.spent / max) * plotH;
    const yInc = padT + plotH - hInc;
    const ySp = padT + plotH - hSp;
    return `<rect x="${x0.toFixed(1)}" y="${yInc.toFixed(1)}" width="${barW}" height="${hInc.toFixed(1)}" rx="3" class="bar-inc" />
      <rect x="${(x0 + barW + 6).toFixed(1)}" y="${ySp.toFixed(1)}" width="${barW}" height="${hSp.toFixed(1)}" rx="3" class="bar-sp" />
      <text x="${(padL + i * slot + slot / 2).toFixed(1)}" y="${H - 8}" class="axis" text-anchor="middle">${h.label}</text>`;
  }).join('\n      ');

  return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="Income versus spending, last six months">
      ${grid}
      ${bars}
    </svg>
    <p class="chart-key"><span class="key-inc"></span> Income <span class="key-sp"></span> Spending</p>`;
}
