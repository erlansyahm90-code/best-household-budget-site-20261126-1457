// DompetKeluarga sample data — one household, November 2026.
// A family of three in Jakarta (2 adults + 1 child). Every figure here is
// the single source of truth: the dashboard, planner, transactions, bills
// and calculators all read from this file, so the numbers can never drift
// apart between pages.

export const FAMILY = {
  name: 'Keluarga Rahmawati',
  members: '2 adults + 1 child',
  city: 'Jakarta, Indonesia',
  monthLabel: 'November 2026',
  monthIndex: 10, // 0-based, for date math (November)
  year: 2026,
};

// Monthly income: salary Rp11,000,000 + side income Rp1,500,000.
export const INCOME = { salary: 11000000, side: 1500000 };
export const TOTAL_INCOME = INCOME.salary + INCOME.side; // 12,500,000

// Budget categories. spent + limit are the month-to-date actuals.
// Spent sums to Rp8,940,000; limits sum to Rp10,100,000.
// group feeds the 50/30/20 comparison: needs = groceries, transport,
// utilities, education, health, other (Rp7,900,000); wants = dining +
// entertainment (Rp1,040,000); the rest is savings (Rp3,560,000).
export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', spent: 2400000, limit: 2750000, group: 'needs', color: '#2D6A4F' },
  { id: 'transport', name: 'Transport', spent: 780000, limit: 1000000, group: 'needs', color: '#40916C' },
  { id: 'utilities', name: 'Utilities', spent: 1150000, limit: 1200000, group: 'needs', color: '#74A57F' },
  { id: 'education', name: 'Education', spent: 1500000, limit: 1500000, group: 'needs', color: '#1B4332' },
  { id: 'health', name: 'Health', spent: 420000, limit: 750000, group: 'needs', color: '#52B788' },
  { id: 'dining', name: 'Dining Out', spent: 690000, limit: 600000, group: 'wants', color: '#C05621' },
  { id: 'entertainment', name: 'Entertainment', spent: 350000, limit: 500000, group: 'wants', color: '#D9A441' },
  { id: 'other', name: 'Other', spent: 1650000, limit: 1800000, group: 'needs', color: '#6B7280' },
];

// The last six months, for the dashboard bar chart. Income is flat;
// spending creeps up toward November.
export const MONTHLY_HISTORY = [
  { label: 'Jun', income: 12500000, spent: 8120000 },
  { label: 'Jul', income: 12500000, spent: 8450000 },
  { label: 'Aug', income: 12500000, spent: 8780000 },
  { label: 'Sep', income: 12500000, spent: 8560000 },
  { label: 'Oct', income: 12500000, spent: 8910000 },
  { label: 'Nov', income: 12500000, spent: 8940000 },
];

// Recent transactions. The listed rows total Rp7,540,000 — a subset of the
// month's Rp8,940,000 of spending (small cash purchases are not itemised).
// Six of the eight categories match their planner total exactly.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', name: 'School fee (SPP) — November', category: 'education', amount: 1500000 },
  { id: 't02', date: '2026-11-01', name: 'Super Indo — weekly groceries', category: 'groceries', amount: 450000 },
  { id: 't03', date: '2026-11-03', name: 'Shell petrol', category: 'transport', amount: 250000 },
  { id: 't04', date: '2026-11-05', name: 'PLN electricity bill', category: 'utilities', amount: 620000 },
  { id: 't05', date: '2026-11-07', name: 'Pasar Minggu — fresh market', category: 'groceries', amount: 380000 },
  { id: 't06', date: '2026-11-08', name: 'Warung Bu Tini — family dinner', category: 'dining', amount: 180000 },
  { id: 't07', date: '2026-11-09', name: 'Cinema tickets + streaming', category: 'entertainment', amount: 350000 },
  { id: 't08', date: '2026-11-10', name: 'PAM water bill', category: 'utilities', amount: 310000 },
  { id: 't09', date: '2026-11-10', name: 'MRT & bus card top-up', category: 'transport', amount: 180000 },
  { id: 't10', date: '2026-11-12', name: 'Pharmacy & clinic visit', category: 'health', amount: 420000 },
  { id: 't11', date: '2026-11-14', name: 'Hypermart — monthly groceries', category: 'groceries', amount: 520000 },
  { id: 't12', date: '2026-11-15', name: 'Internet (IndiHome)', category: 'utilities', amount: 220000 },
  { id: 't13', date: '2026-11-16', name: 'Resto Sederhana — lunch', category: 'dining', amount: 240000 },
  { id: 't14', date: '2026-11-23', name: 'Bakso Pakde — weekend dinner', category: 'dining', amount: 270000 },
  { id: 't15', date: '2026-11-25', name: 'House rent (kontrakan)', category: 'other', amount: 1650000 },
];

// Monthly bills. November is fully paid (today is 26 Nov); December's
// five bills are scheduled. Amounts match the matching categories.
export const BILLS = [
  { id: 'b01', name: 'School fee (SPP)', dueDay: 1, month: 'November', amount: 1500000, status: 'paid' },
  { id: 'b02', name: 'Electricity (PLN)', dueDay: 5, month: 'November', amount: 620000, status: 'paid' },
  { id: 'b03', name: 'Water (PAM)', dueDay: 10, month: 'November', amount: 310000, status: 'paid' },
  { id: 'b04', name: 'Internet (IndiHome)', dueDay: 15, month: 'November', amount: 220000, status: 'paid' },
  { id: 'b05', name: 'House rent (kontrakan)', dueDay: 25, month: 'November', amount: 1650000, status: 'paid' },
  { id: 'b06', name: 'School fee (SPP)', dueDay: 1, month: 'December', amount: 1500000, status: 'scheduled' },
  { id: 'b07', name: 'Electricity (PLN)', dueDay: 5, month: 'December', amount: 620000, status: 'scheduled' },
  { id: 'b08', name: 'Water (PAM)', dueDay: 10, month: 'December', amount: 310000, status: 'scheduled' },
  { id: 'b09', name: 'Internet (IndiHome)', dueDay: 15, month: 'December', amount: 220000, status: 'scheduled' },
  { id: 'b10', name: 'House rent (kontrakan)', dueDay: 25, month: 'December', amount: 1650000, status: 'scheduled' },
];

// Calculator defaults. Savings: Rp25,000,000 goal, Rp6,000,000 saved,
// Rp1,250,000/month -> 16 months (March 2028). Debt: Rp8,000,000 at
// 1.5%/month, Rp1,000,000/month -> 9 months, Rp587,788 total interest.
export const SAVINGS_DEFAULT = { target: 25000000, saved: 6000000, monthly: 1250000 };
export const DEBT_DEFAULT = { principal: 8000000, ratePct: 1.5, payment: 1000000 };

// ---- formatting helpers (Indonesian number style) ----

export function fmtIDR(n) {
  return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function fmtShort(n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toString().replace('.', ',') + ' jt';
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return fmtIDR(n);
}

export function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function monthYearLabel(year, monthIndex) {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
