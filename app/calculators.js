// DompetKeluarga calculators — real maths, live on every keystroke.
//   computeSavings: months until a savings target is reached.
//   computeDebt:   month-by-month amortisation of a loan at a monthly rate.

import { fmtIDR, monthYearLabel } from './data.js';

// Months to reach the goal, counting from the family's current month
// (November 2026). Ceil: a partial month still takes a whole month.
export function computeSavings({ target, saved, monthly }) {
  const t = Number(target) || 0;
  const s = Number(saved) || 0;
  const m = Number(monthly) || 0;
  const remaining = Math.max(0, t - s);
  const progress = t > 0 ? Math.min(100, (s / t) * 100) : 0;
  if (remaining === 0) return { months: 0, finish: 'Already reached', progress, remaining };
  if (m <= 0) return { months: Infinity, finish: 'Never — save something monthly', progress, remaining };
  const months = Math.ceil(remaining / m);
  const finish = monthYearLabel(2026, 10 + months);
  return { months, finish, progress, remaining };
}

// Simulate the loan month by month: interest accrues, then the payment
// lands. Returns months to zero, payoff month, total interest and total
// paid. Defaults: Rp8,000,000 at 1.5%/month, Rp1,000,000/month ->
// 9 months, payoff August 2027, total interest Rp587,788.
export function computeDebt({ principal, ratePct, payment }) {
  const p = Number(principal) || 0;
  const rate = (Number(ratePct) || 0) / 100;
  const pay = Number(payment) || 0;
  if (p <= 0) return { months: 0, finish: 'No debt', totalInterest: 0, totalPaid: 0, finalPayment: 0 };
  if (pay <= 0) return { months: Infinity, finish: 'Never — pay something monthly', totalInterest: 0, totalPaid: 0, finalPayment: 0 };
  if (rate > 0 && pay <= p * rate) {
    return { months: Infinity, finish: 'Never — payment below monthly interest', totalInterest: 0, totalPaid: 0, finalPayment: 0 };
  }
  let balance = p;
  let totalInterest = 0;
  let months = 0;
  let finalPayment = 0;
  while (balance > 0 && months < 600) {
    const interest = balance * rate;
    totalInterest += interest;
    balance += interest;
    months += 1;
    const thisPayment = Math.min(pay, balance);
    balance -= thisPayment;
    if (balance <= 0.005) finalPayment = thisPayment;
  }
  const finish = months >= 600 ? 'Over 50 years' : monthYearLabel(2026, 10 + months);
  return { months, finish, totalInterest, totalPaid: p + totalInterest, finalPayment };
}

function numInput(id, label, value, min, step) {
  return `<label class="field"><span>${label}</span><input type="number" id="${id}" value="${value}" min="${min}" step="${step}" inputmode="numeric"></label>`;
}

export function renderCalculators(state) {
  const s = computeSavings(state.savings);
  const d = computeDebt(state.debt);
  const monthsText = Number.isFinite(s.months) ? `${s.months} month${s.months === 1 ? '' : 's'}` : '—';
  const debtMonths = Number.isFinite(d.months) ? `${d.months} month${d.months === 1 ? '' : 's'}` : '—';

  return `<section class="page-head">
    <h1>Calculators</h1>
    <p>Two questions every household asks: <strong>when will we have enough saved?</strong> and <strong>when are we debt-free?</strong> Type your own numbers — every answer updates live.</p>
  </section>
  <div class="calc-grid">
    <article class="card calc-card">
      <h2>Savings goal</h2>
      <p class="card-sub">House deposit — the family's real goal.</p>
      <div class="fields">
        ${numInput('sv-target', 'Target amount (Rp)', state.savings.target, 0, 100000)}
        ${numInput('sv-saved', 'Already saved (Rp)', state.savings.saved, 0, 100000)}
        ${numInput('sv-monthly', 'Save per month (Rp)', state.savings.monthly, 0, 50000)}
      </div>
      <div class="result" id="sv-result">
        <p class="result-big">Reach it in <strong>${monthsText}</strong></p>
        <p class="result-line">Target month: <strong>${s.finish}</strong></p>
        <p class="result-line">Still to save: <strong>${fmtIDR(s.remaining)}</strong></p>
        <div class="bar"><span style="width:${s.progress.toFixed(1)}%"></span></div>
        <p class="result-line muted">${s.progress.toFixed(0)}% of the goal saved — ${fmtIDR(state.savings.saved)} of ${fmtIDR(state.savings.target)}</p>
      </div>
    </article>
    <article class="card calc-card">
      <h2>Debt payoff</h2>
      <p class="card-sub">Personal loan — pay it off, see the true cost.</p>
      <div class="fields">
        ${numInput('db-principal', 'Amount owed (Rp)', state.debt.principal, 0, 100000)}
        ${numInput('db-rate', 'Interest per month (%)', state.debt.ratePct, 0, 0.1)}
        ${numInput('db-payment', 'Pay per month (Rp)', state.debt.payment, 0, 50000)}
      </div>
      <div class="result" id="db-result">
        <p class="result-big">Debt-free in <strong>${debtMonths}</strong></p>
        <p class="result-line">Payoff month: <strong>${d.finish}</strong></p>
        <p class="result-line">Total interest: <strong>${fmtIDR(d.totalInterest)}</strong></p>
        <p class="result-line">Total paid: <strong>${fmtIDR(d.totalPaid)}</strong>${Number.isFinite(d.months) && d.months > 0 ? ` — last payment ${fmtIDR(d.finalPayment)}` : ''}</p>
        <p class="result-line muted">Paying ${fmtIDR(state.debt.payment)}/month on ${fmtIDR(state.debt.principal)} at ${state.debt.ratePct}%/month.</p>
      </div>
    </article>
  </div>
  <p class="tip">Tip: raising the monthly saving by Rp250,000 on the house deposit pulls the date forward by about 3 months. Raising the loan payment by the same amount saves roughly Rp110,000 of interest.</p>`;
}

// Recompute one calculator's result block in place (no full re-render).
export function refreshSavingsResult(state) {
  const s = computeSavings(state.savings);
  const el = document.getElementById('sv-result');
  if (!el) return;
  const monthsText = Number.isFinite(s.months) ? `${s.months} month${s.months === 1 ? '' : 's'}` : '—';
  el.innerHTML = `<p class="result-big">Reach it in <strong>${monthsText}</strong></p>
    <p class="result-line">Target month: <strong>${s.finish}</strong></p>
    <p class="result-line">Still to save: <strong>${fmtIDR(s.remaining)}</strong></p>
    <div class="bar"><span style="width:${s.progress.toFixed(1)}%"></span></div>
    <p class="result-line muted">${s.progress.toFixed(0)}% of the goal saved — ${fmtIDR(state.savings.saved)} of ${fmtIDR(state.savings.target)}</p>`;
}

export function refreshDebtResult(state) {
  const d = computeDebt(state.debt);
  const el = document.getElementById('db-result');
  if (!el) return;
  const debtMonths = Number.isFinite(d.months) ? `${d.months} month${d.months === 1 ? '' : 's'}` : '—';
  el.innerHTML = `<p class="result-big">Debt-free in <strong>${debtMonths}</strong></p>
    <p class="result-line">Payoff month: <strong>${d.finish}</strong></p>
    <p class="result-line">Total interest: <strong>${fmtIDR(d.totalInterest)}</strong></p>
    <p class="result-line">Total paid: <strong>${fmtIDR(d.totalPaid)}</strong>${Number.isFinite(d.months) && d.months > 0 ? ` — last payment ${fmtIDR(d.finalPayment)}` : ''}</p>
    <p class="result-line muted">Paying ${fmtIDR(state.debt.payment)}/month on ${fmtIDR(state.debt.principal)} at ${state.debt.ratePct}%/month.</p>`;
}
