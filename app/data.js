// All money is stored as integer cents. This is a fictional, two-month household ledger.
const earners = [{ name: 'Jamie', income: 460000 }, { name: 'Morgan', income: 360000 }];
export const household = { name: 'Alder', members: 'Jamie & Morgan', income: earners.reduce((total, earner) => total + earner.income, 0), earners, asOf: '2026-11-26', openingDate: '2026-10-01' };
export const months = [{ id: '2026-11', name: 'November 2026', short: 'Nov', days: 30, elapsed: 26 }, { id: '2026-10', name: 'October 2026', short: 'Oct', days: 31, elapsed: 31 }];
export const categories = [
  { id: 'housing', name: 'Housing', color: '#6C8FFF', icon: 'home', budget: 240000 },
  { id: 'food', name: 'Food & groceries', color: '#38BDF8', icon: 'basket', budget: 95000 },
  { id: 'transport', name: 'Transport', color: '#A78BFA', icon: 'car', budget: 50000 },
  { id: 'utilities', name: 'Utilities', color: '#FBBF24', icon: 'bolt', budget: 38000 },
  { id: 'health', name: 'Health', color: '#F472B6', icon: 'heart', budget: 30000 },
  { id: 'entertainment', name: 'Entertainment', color: '#2DD4BF', icon: 'ticket', budget: 28000 },
  { id: 'subscriptions', name: 'Subscriptions', color: '#FB923C', icon: 'repeat', budget: 10000 },
  { id: 'personal', name: 'Personal', color: '#C4B5FD', icon: 'bag', budget: 30000 },
  { id: 'savings', name: 'Savings', color: '#34D399', icon: 'target', budget: 220000 },
  { id: 'other', name: 'Other', color: '#94A3B8', icon: 'grid', budget: 39000 },
];
export const goals = [
  { id: 'emergency', name: 'A softer landing', purpose: 'Emergency fund', target: 1200000, opening: 750000, monthly: 110000, icon: 'shield', color: '#6C8FFF', note: 'Three months of essential expenses. More peace of mind.', due: 'February 2027' },
  { id: 'cabin', name: 'A week off the grid', purpose: 'Summer cabin trip', target: 300000, opening: 85000, monthly: 60000, icon: 'sun', color: '#2DD4BF', note: 'A lakeside cabin, long walks, and no alarm clocks.', due: 'June 2027' },
  { id: 'laptop', name: 'Ready for the next chapter', purpose: 'New laptop', target: 120000, opening: 70000, monthly: 50000, icon: 'laptop', color: '#A78BFA', note: 'A dependable laptop for Morgan’s evening classes.', due: 'November 2026' },
];
const rows = [
 ['10-01','Maple Court · rent','housing',232000], ['10-02','Cedar Market · weekly groceries','food',18245],
 ['10-03','City electric','utilities',11480], ['10-04','Transit passes · two adults','transport',16000],
 ['10-05','Streambox · family plan','subscriptions',2299], ['10-06','Neighborhood pharmacy','health',4260],
 ['10-08','Cedar Market · pantry restock','food',16480], ['10-09','Fiber internet','utilities',6500],
 ['10-10','Sunday matinee · family tickets','entertainment',6400], ['10-11','Fuel · Oak Street','transport',5830],
 ['10-12','Autumn jackets','personal',12800], ['10-14','Water & waste','utilities',8200],
 ['10-15','Emergency fund transfer','savings',110000,'emergency'], ['10-15','Cabin trip transfer','savings',60000,'cabin'],
 ['10-16','Cedar Market · weekly groceries','food',19365], ['10-17','Music together · family plan','subscriptions',1699],
 ['10-18','Dental checkup copay','health',8500], ['10-20','The Corner Table · dinner','food',8640],
 ['10-21','Community museum membership','entertainment',9500], ['10-22','Phone plans','utilities',9000],
 ['10-23','School supplies & class fee','other',13800], ['10-24','Cedar Market · weekly groceries','food',15920],
 ['10-25','Cloud storage','subscriptions',999], ['10-26','Laptop transfer','savings',30000,'laptop'],
 ['11-01','Maple Court · rent','housing',232000], ['11-02','Cedar Market · weekly groceries','food',19480],
 ['11-03','City electric','utilities',12640], ['11-04','Transit passes · two adults','transport',16000],
 ['11-05','Streambox · family plan','subscriptions',2299], ['11-06','Neighborhood pharmacy','health',3850],
 ['11-07','Cedar Market · pantry restock','food',16290], ['11-08','Fuel · Oak Street','transport',6240],
 ['11-09','Fiber internet','utilities',6500], ['11-10','Winter boots · Jamie','personal',14900],
 ['11-11','Cedar Market · weekly groceries','food',21960], ['11-12','Boiler service & repair','other',42500],
 ['11-14','Water & waste','utilities',8200], ['11-15','Emergency fund transfer','savings',90000,'emergency'],
 ['11-15','Cabin trip transfer','savings',40000,'cabin'], ['11-16','Family bowling night','entertainment',7800],
 ['11-17','Music together · family plan','subscriptions',1699], ['11-18','The Corner Table · dinner','food',9250],
 ['11-19','Annual checkup copay','health',6000], ['11-20','Cedar Market · weekly groceries','food',17840],
 ['11-21','Laptop transfer','savings',20000,'laptop'], ['11-22','Phone plans','utilities',9000],
 ['11-24','Thanksgiving groceries','food',14520], ['11-25','Cloud storage','subscriptions',999],
];
export const transactions = rows.map(([date, description, category, amount, goalId], i) => ({ id: `seed-${i + 1}`, date: `2026-${date}`, description, category, amount, ...(goalId ? { goalId } : {}) }));
export const storageKey = 'hearth-alder-budget-v1';
export const initialState = () => ({ version: 1, budgets: Object.fromEntries(months.map(m => [m.id, Object.fromEntries(categories.map(c => [c.id, c.budget]))])), added: [], deleted: [] });
export const ledger = state => [...transactions, ...state.added].filter(t => !state.deleted.includes(t.id)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
export function summary(state, month) {
  const entries = ledger(state).filter(t => t.date.startsWith(month));
  const actual = Object.fromEntries(categories.map(c => [c.id, entries.filter(t => t.category === c.id).reduce((sum, t) => sum + t.amount, 0)]));
  const saved = actual.savings;
  const spent = Object.entries(actual).filter(([key]) => key !== 'savings').reduce((sum, [, amount]) => sum + amount, 0);
  const budget = Object.values(state.budgets[month]).reduce((sum, value) => sum + value, 0);
  return { entries, actual, saved, spent, budget, income: household.income, remaining: household.income - spent - saved, used: spent + saved, unallocated: household.income - budget, planRemaining: budget - spent - saved };
}
export const goalSaved = (state, id) => goals.find(g => g.id === id).opening + ledger(state).filter(t => t.goalId === id).reduce((sum, t) => sum + t.amount, 0);
