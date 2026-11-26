import { household, months, categories, goals, transactions, storageKey, initialState, summary, goalSaved, ledger } from './data.js';
import { shell, navItems, overview, budget, expenses, savingsGoals, insights, expenseForm, icon, esc } from './views.js';
import { money } from './charts.js';
const app = document.getElementById('app');
const dialog = document.getElementById('expense-dialog');
let persistenceAvailable = true;
const newId = () => `user-${globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}`;
function readState() {
 const fresh = initialState();
 try {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return fresh;
  const saved = JSON.parse(raw);
  if (saved.version !== 1 || !saved.budgets || !Array.isArray(saved.added) || !Array.isArray(saved.deleted)) throw Error('Invalid saved format');
  for (const m of months) for (const c of categories) {
   const value = saved.budgets[m.id]?.[c.id];
   if (!Number.isSafeInteger(value) || value < 0 || value > 100000000) throw Error('Invalid budget');
   fresh.budgets[m.id][c.id] = value;
  }
  const ids = new Set(transactions.map(t=>t.id));
  for (const t of saved.added) {
   if (!t || typeof t.id!=='string' || !/^user-[a-zA-Z0-9-]+$/.test(t.id) || ids.has(t.id) || typeof t.description!=='string' || !t.description.trim() || t.description.length>80 || !categories.some(c=>c.id===t.category) || !validDate(t.date) || !Number.isSafeInteger(t.amount) || t.amount<=0 || t.amount>100000000 || (t.goalId && (t.category!=='savings' || !goals.some(g=>g.id===t.goalId)))) throw Error('Invalid transaction');
   ids.add(t.id); fresh.added.push(t);
  }
  fresh.deleted = [...new Set(saved.deleted.filter(id=>typeof id==='string' && ids.has(id)))];
  return fresh;
 } catch {
  persistenceAvailable = false;
  return initialState();
 }
}
function validDate(value) {
 if (typeof value !== 'string' || !/^2026-(10|11)-\d{2}$/.test(value) || value<household.openingDate || value>household.asOf) return false;
 const date = new Date(`${value}T12:00:00Z`);
 return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10)===value;
}
let state = readState(), month = '2026-11', filter = 'all', search = '', returnFocus = null, undoTimer = null;
app.innerHTML = shell();
const main = document.getElementById('main');
function route() { return navItems.some(([path])=>`#${path}`===location.hash) ? location.hash.slice(1) : '/'; }
function announce(message) { document.getElementById('status').textContent = message; }
function persist() {
 try { localStorage.setItem(storageKey,JSON.stringify(state)); persistenceAvailable=true; }
 catch { persistenceAvailable=false; }
 document.getElementById('storage-warning').hidden = persistenceAvailable;
}
function render(moveFocus = false) {
 window.__shotReady = false;
 const current = route();
 if (location.hash && !navItems.some(([path])=>`#${path}`===location.hash)) { location.replace('#/'); return; }
 document.title = `${navItems.find(([path])=>path===current)[1]} · Hearth`;
 document.getElementById('section-label').textContent = navItems.find(([path])=>path===current)[1];
 document.querySelectorAll('[data-nav]').forEach(link=>{ if(link.dataset.nav===current) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current'); });
 const views = { '/': overview, '/budget': budget, '/expenses': expenses, '/goals': savingsGoals, '/insights': insights };
 main.innerHTML = views[current](state,month,filter,search);
 if (moveFocus) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
 window.__shotReady = true;
}
function refreshPreserving(id, position) {
 render();
 const input = document.getElementById(id);
 if (input) { input.focus({preventScroll:true}); if(typeof position==='number' && input.type==='search') input.setSelectionRange(position,position); }
}
function showToast(message, undo = null) {
 clearTimeout(undoTimer);
 const toast = document.getElementById('toast');
 toast.replaceChildren();
 const span = document.createElement('span'); span.textContent=message; toast.append(span);
 if(undo) { const button=document.createElement('button'); button.className='button secondary'; button.textContent='Undo'; button.addEventListener('click',()=>{undo();toast.hidden=true;});toast.append(button); }
 const dismiss=document.createElement('button');
 dismiss.className='icon-button';dismiss.type='button';dismiss.setAttribute('aria-label','Dismiss notification');dismiss.innerHTML=icon('plus','close-icon');
 dismiss.addEventListener('click',()=>{toast.hidden=true;(document.getElementById('search') || main).focus({preventScroll:true});});
 toast.append(dismiss);
 toast.hidden=false; announce(message);
 if(!undo) undoTimer=setTimeout(()=>{if(!toast.contains(document.activeElement)) toast.hidden=true;},12000);
}
function fieldError(form,name,message) {
 const input=form.elements.namedItem(name), error=document.getElementById(`${name}-error`);
 if(error) error.textContent=message;
 if(input) input.setAttribute('aria-invalid',String(Boolean(message)));
 return Boolean(message);
}
function openExpense(trigger) {
 returnFocus = trigger;
 dialog.innerHTML=expenseForm(month);
 dialog.showModal();
 document.getElementById('expense-description').focus();
}
function closeExpense() { dialog.close(); }
dialog.addEventListener('close',()=>{ if(returnFocus?.isConnected) returnFocus.focus(); else (document.querySelector('[data-action="open-expense"]') || main).focus({preventScroll:true}); });
document.addEventListener('click', event=>{
 const skip=event.target.closest('.skip-link');
 if(skip) {event.preventDefault();main.focus();main.scrollIntoView({block:'start'});return;}
 const errorLink=event.target.closest('[data-error-target]');
 if(errorLink) {event.preventDefault();document.getElementById(errorLink.dataset.errorTarget)?.focus();return;}
 const action=event.target.closest('[data-action]');
 if(action?.dataset.action==='open-expense') openExpense(action);
 if(action?.dataset.action==='close-expense') closeExpense();
 if(action?.dataset.action==='clear-filters') {filter='all';search='';render();document.getElementById('search')?.focus();}
 const deletion=event.target.closest('[data-delete]');
 if(deletion) {
  const id=deletion.dataset.delete, entry=ledger(state).find(t=>t.id===id);
  if(!entry) return;
  state.deleted.push(id); persist(); render();
  (document.querySelector('[data-delete]') || document.getElementById('search') || main).focus({preventScroll:true});
  showToast(`Deleted ${entry.description}.`,()=>{state.deleted=state.deleted.filter(item=>item!==id);persist();render();(document.querySelector(`[data-delete="${id}"]`) || main).focus({preventScroll:true});announce('Transaction restored.');});
 }
});
document.addEventListener('change', event=>{
 if(event.target.id==='month-select') {month=event.target.value; render();document.getElementById('month-select')?.focus();announce(`Showing ${months.find(m=>m.id===month).name}.`);}
 if(event.target.id==='category-filter') {filter=event.target.value;render();document.getElementById('category-filter')?.focus();announce(`${document.querySelectorAll('.transactions tbody tr').length} matching transactions.`);}
 if(event.target.dataset.budget && event.target.getAttribute('aria-invalid')!=='true' && !event.target.validity.badInput) { const value=Number(event.target.value);if(event.target.value!==''&&value>=0&&value<=1000000) event.target.value=value.toFixed(2); }
});
document.addEventListener('input',event=>{
 const input=event.target;
 if(input.id==='search') {search=input.value;refreshPreserving('search',input.selectionStart);announce(`${document.querySelectorAll('.transactions tbody tr').length} matching transactions.`);}
 if(input.dataset.budget) {
  const key=input.dataset.budget, value=Number(input.value), cents=Math.round(value*100), error=document.getElementById(`error-budget-${key}`);
  if(input.value===''||!Number.isFinite(value)||value<0||value>1000000||Math.abs(value*100-cents)>0.00001) {error.textContent='Enter $0–$1,000,000, up to 2 decimals.';input.setAttribute('aria-invalid','true');return;}
  state.budgets[month][key]=cents; persist();
  // Keep the live input mounted: replacing it loses a decimal point mid-keystroke.
  const template=document.createElement('template');
  template.innerHTML=budget(state,month);
  for(const selector of ['.allocation','.budget-table tfoot']) main.querySelector(selector).replaceWith(template.content.querySelector(selector));
  const row=input.closest('tr'), nextRow=template.content.querySelector(`[data-budget="${key}"]`).closest('tr');
  for(const selector of ['[data-label="Remaining"]','.usage']) row.querySelector(selector).replaceWith(nextRow.querySelector(selector));
  error.textContent='';input.removeAttribute('aria-invalid');
  announce(`${categories.find(c=>c.id===key).name} limit ${money(cents,true)}. Total plan ${money(summary(state,month).budget,true)}.`);
 }
});
document.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id==='expense-form') {
  event.preventDefault();
  const values=Object.fromEntries(new FormData(form)), amount=Number(values.amount), cents=Math.round(amount*100);
  const errors=[fieldError(form,'date',!validDate(values.date)?'Choose a date from Oct 1 through Nov 26, 2026.':''),fieldError(form,'description',!values.description.trim()?'Add a short description.':values.description.trim().length>80?'Keep it to 80 characters.':''),fieldError(form,'category',!categories.some(c=>c.id===values.category)?'Choose a category.':''),fieldError(form,'amount',!Number.isFinite(amount)||amount<=0||amount>1000000||Math.abs(amount*100-cents)>0.00001?'Enter $0.01–$1,000,000, up to 2 decimals.':'')];
  const errorSummary=document.getElementById('expense-errors');
  const count=errors.filter(Boolean).length;
  errorSummary.hidden=count<2;
  if(count>1) {
   const fields=[['date','Date'],['description','Description'],['category','Category'],['amount','Amount']];
   errorSummary.innerHTML=`<p>Check ${count} fields before adding this expense.</p><ul>${fields.filter((_,index)=>errors[index]).map(([name,label])=>`<li><a href="#expense-${name}" data-error-target="expense-${name}">${label}: ${esc(document.getElementById(`${name}-error`).textContent)}</a></li>`).join('')}</ul>`;
   errorSummary.focus();return;
  }
  if(count) {form.querySelector('[aria-invalid="true"]').focus();return;}
  state.added.push({id:newId(),date:values.date,description:values.description.trim(),category:values.category,amount:cents});
  month=values.date.slice(0,7);filter='all';search='';persist();render();closeExpense();
  showToast(`Added ${values.description.trim()} · ${money(cents,true)}.`);
 }
 if(form.matches('.fund-form')) {
  event.preventDefault();
  const goal=goals.find(g=>g.id===form.dataset.goal), value=Number(form.elements.amount.value), cents=Math.round(value*100), remaining=goal.target-goalSaved(state,goal.id), available=summary(state,month).remaining;
  let error='';
  if(!Number.isFinite(value)||value<=0||Math.abs(value*100-cents)>0.00001) error='Enter a positive amount with up to 2 decimals.';
  else if(cents>remaining) error=`This goal needs only ${money(remaining,true)} more.`;
  else if(cents>available) error=`Only ${money(Math.max(0,available),true)} is available this month.`;
  if(error) {document.getElementById(`fund-error-${goal.id}`).textContent=error;form.elements.amount.setAttribute('aria-invalid','true');form.elements.amount.focus();return;}
  const date=month==='2026-11'?household.asOf:'2026-10-31';
  state.added.push({id:newId(),date,description:`${goal.purpose} · contribution`,category:'savings',amount:cents,goalId:goal.id});
  persist();render();main.focus({preventScroll:true});showToast(`${money(cents,true)} added to ${goal.purpose.toLowerCase()}.${cents===remaining?' Goal reached!':''}`);
 }
});
window.addEventListener('hashchange',()=>{if(dialog.open)closeExpense();render(true);});
document.getElementById('storage-warning').hidden=persistenceAvailable;
render();
