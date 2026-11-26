// DompetKeluarga state — one mutable state object built from data.js,
// plus every derived total the pages need. Pages never compute totals
// themselves; they call these helpers so all pages always agree.

import {
  BILLS, CATEGORIES, FAMILY, INCOME, MONTHLY_HISTORY,
  SAVINGS_DEFAULT, DEBT_DEFAULT, TOTAL_INCOME, TRANSACTIONS,
} from './data.js';

export function createState() {
  return {
    family: { ...FAMILY },
    income: { ...INCOME },
    categories: CATEGORIES.map((c) => ({ ...c })),
    history: MONTHLY_HISTORY.map((h) => ({ ...h })),
    transactions: TRANSACTIONS.map((t) => ({ ...t }))
      // Newest first, so the dashboard "Latest five" and the transactions
      // page both list the most recent entries at the top.
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    bills: BILLS.map((b) => ({ ...b })),
    savings: { ...SAVINGS_DEFAULT },
    debt: { ...DEBT_DEFAULT },
    nextTxId: 16,
  };
}

export function totalIncome(state) {
  return state.income.salary + state.income.side;
}

export function totalSpent(state) {
  return state.categories.reduce((sum, c) => sum + c.spent, 0);
}

export function totalBudget(state) {
  return state.categories.reduce((sum, c) => sum + c.limit, 0);
}

export function remaining(state) {
  return totalIncome(state) - totalSpent(state);
}

export function overBudgetCategories(state) {
  return state.categories.filter((c) => c.spent > c.limit);
}

export function categoryById(state, id) {
  return state.categories.find((c) => c.id === id);
}

export function groupTotals(state) {
  const needs = state.categories
    .filter((c) => c.group === 'needs')
    .reduce((sum, c) => sum + c.spent, 0);
  const wants = state.categories
    .filter((c) => c.group === 'wants')
    .reduce((sum, c) => sum + c.spent, 0);
  return { needs, wants, savings: remaining(state) };
}

// Health score, 0–100, from two transparent rules:
//   −15 for each category over its budget,
//   −1 for each whole percent point of needs spending above the 50% target.
// November 2026: 1 over-budget category, needs at 63.2% → 100 − 15 − 14 = 71.
export function healthScore(state) {
  const over = overBudgetCategories(state).length;
  const { needs } = groupTotals(state);
  const needsPct = (needs / totalIncome(state)) * 100;
  const needsPenalty = Math.max(0, Math.ceil(needsPct - 50));
  return Math.max(0, Math.min(100, 100 - 15 * over - needsPenalty));
}

export function healthLabel(score) {
  if (score >= 80) return 'Excellent — keep it up';
  if (score >= 65) return 'Good — one fix needed';
  if (score >= 50) return 'Fair — tighten two habits';
  return 'Needs attention';
}

// ---- transactions ledger ----

export function listedTotal(transactions) {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}

export function addTransaction(state, { date, name, category, amount }) {
  const tx = {
    id: 't' + String(state.nextTxId).padStart(2, '0'),
    date, name, category, amount: Number(amount),
  };
  state.nextTxId += 1;
  state.transactions.push(tx);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return tx;
}

export function updateTransaction(state, id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return null;
  Object.assign(tx, patch, { amount: Number(patch.amount ?? tx.amount) });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
}

// ---- budget planner ----

export function setBudgetLimit(state, categoryId, limit) {
  const cat = categoryById(state, categoryId);
  if (!cat) return null;
  cat.limit = Math.max(0, Math.round(Number(limit) || 0));
  return cat;
}

// ---- bills ----

export function toggleBill(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return null;
  bill.status = bill.status === 'paid' ? 'unpaid' : 'paid';
  return bill;
}

export function billsSummary(state, month) {
  const rows = state.bills.filter((b) => b.month === month);
  const paid = rows.filter((b) => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0);
  const total = rows.reduce((sum, b) => sum + b.amount, 0);
  return { rows, paid, total, remaining: total - paid };
}

export function nextBill(state) {
  const order = { November: 11, December: 12 };
  const upcoming = state.bills
    .filter((b) => b.status !== 'paid')
    .sort((a, b) => (order[a.month] - order[b.month]) || (a.dueDay - b.dueDay));
  return upcoming[0] ?? null;
}
