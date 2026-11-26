// DompetKeluarga app — bootstrap, hash router and event wiring.
// index.html loads this module with a dynamic import, so the first load
// is only index.html and style.css; everything else arrives here.
// All clicks and inputs are handled by delegation on #app, so every
// control on every page works without per-page wiring.

import { createState, addTransaction, deleteTransaction, setBudgetLimit, toggleBill, updateTransaction, listedTotal, categoryById } from './state.js';
import { fmtIDR } from './data.js';
import { renderDashboard, renderPlanner, renderTransactions, renderBills, transactionRows } from './pages.js';
import { renderCalculators, refreshSavingsResult, refreshDebtResult } from './calculators.js';

const state = createState();
const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('nav a')];
let currentFilter = 'all';
let editingId = null;

const ROUTES = {
  '': () => renderDashboard(state),
  planner: () => renderPlanner(state),
  transactions: () => renderTransactions(state, currentFilter),
  calculators: () => renderCalculators(state),
  bills: () => renderBills(state),
};

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const key = Object.prototype.hasOwnProperty.call(ROUTES, hash) ? hash : '';
  app.innerHTML = ROUTES[key]();
  navLinks.forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('active', target === key);
    if (target === key) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function rerenderTransactions() {
  const rows = currentFilter === 'all'
    ? state.transactions
    : state.transactions.filter((t) => t.category === currentFilter);
  const body = document.getElementById('tx-body');
  if (body) body.innerHTML = transactionRows(state, rows);
  const total = document.getElementById('tx-total');
  if (total) total.textContent = fmtIDR(listedTotal(rows));
  const count = document.getElementById('tx-count');
  if (count) count.textContent = String(rows.length);
}

// Inline row editing: replace the row's cells with inputs, Save/Cancel.
function startEdit(id) {
  if (editingId) cancelEdit();
  editingId = id;
  const row = document.querySelector(`tr[data-tx="${id}"]`);
  if (!row) return;
  const tx = state.transactions.find((t) => t.id === id);
  const cells = row.querySelectorAll('td');
  cells[1].innerHTML = `<input type="text" data-edit-field="name" value="${tx.name.replace(/"/g, '&quot;')}">`;
  cells[2].innerHTML = `<select data-edit-field="category">${state.categories.map((c) => `<option value="${c.id}"${c.id === tx.category ? ' selected' : ''}>${c.name}</option>`).join('')}</select>`;
  cells[3].innerHTML = `<input type="number" data-edit-field="amount" value="${tx.amount}" min="0" step="1000">`;
  cells[4].innerHTML = `<button type="button" data-save="${id}">Save</button><button type="button" data-cancel-edit="${id}">Cancel</button>`;
}

function cancelEdit() {
  if (!editingId) return;
  editingId = null;
  rerenderTransactions();
}

function saveEdit(id) {
  const row = document.querySelector(`tr[data-tx="${id}"]`);
  if (!row) return;
  const name = row.querySelector('[data-edit-field="name"]').value.trim();
  const category = row.querySelector('[data-edit-field="category"]').value;
  const amount = Number(row.querySelector('[data-edit-field="amount"]').value);
  if (!name || !(amount > 0)) return;
  updateTransaction(state, id, { name, category, amount });
  editingId = null;
  rerenderTransactions();
}

app.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const editId = target.getAttribute('data-edit');
  if (editId) { startEdit(editId); return; }
  const saveId = target.getAttribute('data-save');
  if (saveId) { saveEdit(saveId); return; }
  const cancelId = target.getAttribute('data-cancel-edit');
  if (cancelId) { cancelEdit(); return; }
  const delId = target.getAttribute('data-delete');
  if (delId) {
    if (editingId === delId) editingId = null;
    deleteTransaction(state, delId);
    rerenderTransactions();
    return;
  }
  const billId = target.getAttribute('data-bill');
  if (billId) {
    toggleBill(state, billId);
    route();
  }
});

app.addEventListener('submit', (event) => {
  if (event.target.id !== 'tx-add') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  addTransaction(state, {
    date: String(data.get('date')),
    name: String(data.get('name')).trim(),
    category: String(data.get('category')),
    amount: Number(data.get('amount')),
  });
  form.reset();
  form.querySelector('[name="date"]').value = '2026-11-26';
  rerenderTransactions();
});

app.addEventListener('change', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
  if (target.id === 'tx-filter') {
    currentFilter = target.value;
    rerenderTransactions();
    return;
  }
  const limitFor = target.getAttribute('data-limit-for');
  if (limitFor) {
    setBudgetLimit(state, limitFor, target.value);
    route(); // re-render planner so bars, totals and 50/30/20 all follow
  }
});

app.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.id.startsWith('sv-')) {
    state.savings.target = Number(document.getElementById('sv-target').value) || 0;
    state.savings.saved = Number(document.getElementById('sv-saved').value) || 0;
    state.savings.monthly = Number(document.getElementById('sv-monthly').value) || 0;
    refreshSavingsResult(state);
  } else if (target.id.startsWith('db-')) {
    state.debt.principal = Number(document.getElementById('db-principal').value) || 0;
    state.debt.ratePct = Number(document.getElementById('db-rate').value) || 0;
    state.debt.payment = Number(document.getElementById('db-payment').value) || 0;
    refreshDebtResult(state);
  }
});

window.addEventListener('hashchange', route);
route();
