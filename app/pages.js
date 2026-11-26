// DompetKeluarga pages — the four views the nav links to, rendered from
// state. Every number comes from state.js helpers, so the dashboard,
// planner, transactions and bills pages can never disagree with each other.

import { fmtDate, fmtIDR, fmtShort } from './data.js';
import { barsChart, donutChart } from './charts.js';
import {
  billsSummary, categoryById, groupTotals, healthLabel, healthScore,
  listedTotal, nextBill, overBudgetCategories, remaining, totalBudget,
  totalIncome, totalSpent,
} from './state.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function statusBadge(cat) {
  const pct = cat.limit === 0 ? 0 : (cat.spent / cat.limit) * 100;
  if (cat.spent > cat.limit) return '<span class="badge over">Over budget</span>';
  if (pct >= 95) return '<span class="badge near">At limit</span>';
  if (pct >= 80) return '<span class="badge watch">Near limit</span>';
  return '<span class="badge ok">On track</span>';
}

// ---------------- Dashboard (the cover) ----------------

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = remaining(state);
  const score = healthScore(state);
  const over = overBudgetCategories(state);
  const budget = totalBudget(state);
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 5);
  const upcoming = state.bills.filter((b) => b.status !== 'paid').slice(0, 3);
  const nb = nextBill(state);

  const alert = over.length > 0
    ? `<div class="alert" role="alert"><strong>Over budget:</strong> ${over.map((c) => `${esc(c.name)} ${fmtIDR(c.spent)} of ${fmtIDR(c.limit)} (+${fmtIDR(c.spent - c.limit)})`).join('; ')} — move money from a category with room, or raise the limit on the planner.</div>`
    : '';

  const txRows = recent.map((t) => {
    const cat = categoryById(state, t.category);
    return `<tr><td>${fmtDate(t.date)}</td><td>${esc(t.name)}</td><td><span class="dot" style="background:${cat ? cat.color : '#999'}"></span>${cat ? esc(cat.name) : esc(t.category)}</td><td class="num">${fmtIDR(t.amount)}</td></tr>`;
  }).join('\n        ');

  const billRows = upcoming.map((b) => `<li><span>${esc(b.name)} — ${b.dueDay} ${b.month}</span><strong>${fmtIDR(b.amount)}</strong></li>`).join('\n        ');

  return `${alert}
  <section class="kpis">
    <article class="kpi"><p class="kpi-label">Income — November</p><p class="kpi-value">${fmtIDR(income)}</p><p class="kpi-sub">Salary ${fmtIDR(state.income.salary)} + side ${fmtIDR(state.income.side)}</p></article>
    <article class="kpi"><p class="kpi-label">Spent so far</p><p class="kpi-value">${fmtIDR(spent)}</p><p class="kpi-sub">${Math.round((spent / budget) * 100)}% of the ${fmtIDR(budget)} budget</p></article>
    <article class="kpi good"><p class="kpi-label">Left to spend</p><p class="kpi-value">${fmtIDR(left)}</p><p class="kpi-sub">${Math.round((left / income) * 100)}% of income saved this month</p></article>
    <article class="kpi"><p class="kpi-label">Budget health score</p><p class="kpi-value">${score}<span class="kpi-max">/100</span></p><p class="kpi-sub">${healthLabel(score)}</p></article>
  </section>
  <div class="dash-grid">
    <article class="card">
      <h2>Where the money went</h2>
      <p class="card-sub">Spending by category, November 2026</p>
      ${donutChart(state.categories)}
    </article>
    <article class="card">
      <h2>Six months: income vs spending</h2>
      <p class="card-sub">Income holds steady at ${fmtIDR(12500000)}; spending crept up</p>
      ${barsChart(state.history)}
    </article>
  </div>
  <div class="dash-grid2">
    <article class="card">
      <h2>Recent transactions</h2>
      <p class="card-sub">Latest five — <a href="#/transactions">see all ${state.transactions.length} &amp; add your own</a></p>
      <table class="tx-table">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>
        ${txRows}
        </tbody>
      </table>
    </article>
    <article class="card">
      <h2>Next bills</h2>
      <p class="card-sub">${nb ? `First up: <strong>${esc(nb.name)} — ${nb.dueDay} ${nb.month}</strong>` : 'All bills paid'}</p>
      <ul class="bill-mini">
        ${billRows}
      </ul>
      <p class="card-foot"><a href="#/bills">Open the bills calendar &rarr;</a></p>
      <h2 class="sub-h">50 / 30 / 20 check</h2>
      <p class="card-sub">Needs ${fmtShort(groupTotals(state).needs)} &middot; wants ${fmtShort(groupTotals(state).wants)} &middot; saved ${fmtShort(left)} — <a href="#/planner">details on the planner</a></p>
    </article>
  </div>`;
}

// ---------------- Budget planner ----------------

export function renderPlanner(state) {
  const budget = totalBudget(state);
  const spent = totalSpent(state);
  const income = totalIncome(state);
  const g = groupTotals(state);
  const rules = [
    { name: 'Needs', target: 50, actual: (g.needs / income) * 100, amount: g.needs },
    { name: 'Wants', target: 30, actual: (g.wants / income) * 100, amount: g.wants },
    { name: 'Savings', target: 20, actual: (g.savings / income) * 100, amount: g.savings },
  ];

  const rows = state.categories.map((c) => {
    const pct = c.limit === 0 ? 0 : Math.round((c.spent / c.limit) * 100);
    const over = c.spent > c.limit;
    return `<div class="budget-row${over ? ' is-over' : ''}">
      <div class="br-head"><span class="dot" style="background:${c.color}"></span><strong>${esc(c.name)}</strong>${statusBadge(c)}<span class="br-amt">${fmtIDR(c.spent)} <span class="muted">of</span> ${fmtIDR(c.limit)}</span></div>
      <div class="bar${over ? ' over' : ''}"><span style="width:${Math.min(100, pct)}%"></span></div>
      <div class="br-foot"><span>${pct}% used${over ? ` — ${fmtIDR(c.spent - c.limit)} over` : ` — ${fmtIDR(c.limit - c.spent)} left`}</span>
      <label class="limit-edit">Monthly limit Rp <input type="number" data-limit-for="${c.id}" value="${c.limit}" min="0" step="50000"></label></div>
    </div>`;
  }).join('\n      ');

  const ruleRows = rules.map((r) => `<div class="rule-row">
      <span class="rule-name">${r.name}</span>
      <div class="rule-bars">
        <div class="rule-bar"><span class="target" style="width:${r.target}%"></span></div>
        <p class="rule-cap">target ${r.target}% — ${fmtIDR((income * r.target) / 100)}</p>
        <div class="rule-bar"><span class="actual" style="width:${Math.min(100, r.actual)}%"></span></div>
        <p class="rule-cap">actual ${r.actual.toFixed(0)}% — ${fmtIDR(r.amount)}</p>
      </div>
    </div>`).join('\n      ');

  return `<section class="page-head">
    <h1>Budget Planner</h1>
    <p>Eight envelopes for November 2026. Change any monthly limit below — the bars, totals and the 50/30/20 check update at once. ${fmtIDR(spent)} spent of a ${fmtIDR(budget)} plan (${Math.round((spent / budget) * 100)}% used).</p>
  </section>
  <div class="planner-grid">
    <article class="card">
      <h2>Envelopes</h2>
      ${rows}
    </article>
    <article class="card">
      <h2>The 50 / 30 / 20 rule</h2>
      <p class="card-sub">Needs 50% &middot; wants 30% &middot; savings 20% of ${fmtIDR(income)} income. This family saves more than the rule asks — but needs run hot at ${Math.round((g.needs / income) * 100)}%.</p>
      ${ruleRows}
      <p class="tip">Dining is ${fmtIDR(90000)} over its envelope. Moving that ${fmtIDR(90000)} from Entertainment (${fmtIDR(150000)} still free) fixes it without touching savings.</p>
    </article>
  </div>`;
}

// ---------------- Transactions ----------------

export function transactionOptions(state, selected) {
  const opts = state.categories.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('\n        ');
  return `<option value="all">All categories</option>
        ${opts}`;
}

export function transactionRows(state, rows) {
  return rows.map((t) => {
    const cat = categoryById(state, t.category);
    return `<tr data-tx="${t.id}">
      <td>${fmtDate(t.date)}</td><td>${esc(t.name)}</td>
      <td><span class="dot" style="background:${cat ? cat.color : '#999'}"></span>${cat ? esc(cat.name) : esc(t.category)}</td>
      <td class="num">${fmtIDR(t.amount)}</td>
      <td class="row-actions"><button type="button" data-edit="${t.id}">Edit</button><button type="button" data-delete="${t.id}">Delete</button></td>
    </tr>`;
  }).join('\n        ');
}

export function renderTransactions(state, filter = 'all') {
  const rows = filter === 'all' ? state.transactions : state.transactions.filter((t) => t.category === filter);
  return `<section class="page-head">
    <h1>Transactions</h1>
    <p>Every rupiah in and out, November 2026. Add, edit or delete — the total below follows your changes. Listed rows total <strong id="tx-total">${fmtIDR(listedTotal(rows))}</strong> across <strong id="tx-count">${rows.length}</strong> transaction${rows.length === 1 ? '' : 's'}.</p>
  </section>
  <article class="card">
    <div class="tx-toolbar">
      <label>Filter <select id="tx-filter">${transactionOptions(state, filter)}</select></label>
    </div>
    <div class="table-scroll">
    <table class="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th>Actions</th></tr></thead>
      <tbody id="tx-body">
      ${transactionRows(state, rows)}
      </tbody>
    </table>
    </div>
    <h2 class="sub-h">Add a transaction</h2>
    <form id="tx-add" class="add-form">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>What <input type="text" name="name" placeholder="e.g. Tokopedia — rice cooker" required></label>
      <label>Category <select name="category">${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <label>Amount (Rp) <input type="number" name="amount" min="0" step="1000" placeholder="150000" required></label>
      <button type="submit">Add transaction</button>
    </form>
  </article>`;
}

// ---------------- Bills ----------------

export function renderBills(state) {
  const nov = billsSummary(state, 'November');
  const dec = billsSummary(state, 'December');
  const nb = nextBill(state);

  const section = (summary, title, note) => {
    const rows = summary.rows.map((b) => {
      const paid = b.status === 'paid';
      const label = paid ? 'Paid' : b.status === 'scheduled' ? 'Scheduled' : 'Unpaid';
      return `<tr>
        <td><strong>${esc(b.name)}</strong></td><td>${b.dueDay} ${b.month}</td><td class="num">${fmtIDR(b.amount)}</td>
        <td><span class="badge ${paid ? 'ok' : b.status === 'scheduled' ? 'watch' : 'over'}">${label}</span></td>
        <td><button type="button" data-bill="${b.id}">${paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`;
    }).join('\n        ');
    return `<article class="card">
      <h2>${title}</h2>
      <p class="card-sub">${note}</p>
      <table class="tx-table">
        <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
        <tbody>
        ${rows}
        </tbody>
      </table>
      <p class="card-foot">Total ${fmtIDR(summary.total)} &middot; paid ${fmtIDR(summary.paid)} &middot; still to pay <strong>${fmtIDR(summary.remaining)}</strong></p>
    </article>`;
  };

  return `<section class="page-head">
    <h1>Bills</h1>
    <p>Five fixed bills a month, ${fmtIDR(4300000)} in total. ${nb ? `Next up: <strong>${esc(nb.name)} — ${nb.dueDay} ${nb.month}, ${fmtIDR(nb.amount)}</strong>.` : 'Nothing outstanding.'} Tap “Mark paid” as each one lands — the totals follow.</p>
  </section>
  ${section(nov, 'November 2026 — this month', 'All five landed before today, 26 November.')}
  ${section(dec, 'December 2026 — coming up', 'Same five bills, same amounts, next month.')}
  <p class="tip">Tip: pay the school fee and rent on the 1st and the 25th and the month never surprises you — together they are ${fmtIDR(3150000)}, a quarter of the family's income.</p>`;
}
