// Original SVG charts, with textual equivalents and native SVG tooltips.
const escape = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const money = (cents, decimals = false) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: decimals ? 2 : 0 }).format(cents / 100);
export const completionPercent = (value, total) => total > 0 ? value >= total ? 100 : Math.min(99.9, Math.max(0, Math.round(value / total * 1000) / 10)) : 0;
export function progress(value, total, color = 'var(--secondary)', label = 'Progress') {
  const percent = total > 0 ? Math.min(100, Math.max(0, value / total * 100)) : value > 0 ? 100 : 0;
  const detail = total > 0 ? `${money(value,true)} of ${money(total,true)} (${value > total ? Math.round(value/total*1000)/10 : completionPercent(value,total)}%)` : `${money(value,true)} recorded; no amount allocated`;
  return `<svg class="progress" viewBox="0 0 100 5" preserveAspectRatio="none" role="img" focusable="false" aria-label="${escape(label)}: ${escape(detail)}"><rect width="100" height="5" rx="2.5" fill="var(--track)"/><rect width="${percent}" height="5" rx="2.5" fill="${color}"/></svg>`;
}
export function donut(items, total) {
  const circumference = 2 * Math.PI * 78;
  let offset = 0;
  const segments = items.filter(x => x.amount > 0).map(item => {
    const length = item.amount / (total || 1) * circumference;
    const visibleLength = length - Math.min(3, length * 0.12);
    const svg = `<circle cx="110" cy="110" r="78" fill="none" stroke="${item.color}" stroke-width="22" stroke-dasharray="${visibleLength} ${circumference - visibleLength}" stroke-dashoffset="${-offset}" transform="rotate(-90 110 110)"><title>${escape(item.name)}: ${money(item.amount, true)}</title></circle>`;
    offset += length;
    return svg;
  }).join('');
  return `<svg class="donut" viewBox="0 0 220 220" role="img" focusable="false" aria-label="Spending by category. ${escape(items.map(x => `${x.name}: ${money(x.amount, true)}`).join('; '))}"><circle cx="110" cy="110" r="78" fill="none" stroke="var(--track)" stroke-width="22"/>${segments}<text x="110" y="105" text-anchor="middle" class="donut-label">TOTAL SPENT</text><text x="110" y="133" text-anchor="middle" class="donut-value">${money(total,true)}</text></svg>`;
}
export function bars(data) {
  const max = Math.ceil(Math.max(...data.map(x => Math.max(x.spent, x.saved)), 10000) / 200000) * 200000;
  const plotHeight = 150;
  const grid = Array.from({ length: 5 }, (_, i) => {
    const y = 24 + i * plotHeight / 4;
    const tick = Number((max / 100000 * (1 - i / 4)).toFixed(1));
    return `<line x1="54" x2="426" y1="${y}" y2="${y}" stroke="var(--track)" stroke-dasharray="3 5"/><text x="44" y="${y + 4}" text-anchor="end" class="axis-label">$${tick}k</text>`;
  }).join('');
  const columns = data.map((item, i) => {
    const x = 135 + i * 174;
    const height = amount => amount / max * plotHeight;
    return `<rect x="${x - 34}" y="${174 - height(item.spent)}" width="30" height="${height(item.spent)}" rx="5" fill="var(--secondary)"><title>${escape(item.name)} spending: ${money(item.spent, true)}</title></rect><rect x="${x + 6}" y="${174 - height(item.saved)}" width="30" height="${height(item.saved)}" rx="5" fill="var(--green)"><title>${escape(item.name)} saved: ${money(item.saved, true)}</title></rect><text x="${x}" y="198" text-anchor="middle" class="axis-label">${escape(item.name)}</text><text x="${x}" y="218" text-anchor="middle" class="axis-value">Spent ${money(item.spent,true)}</text><text x="${x}" y="238" text-anchor="middle" class="axis-value">Saved ${money(item.saved,true)}</text>`;
  }).join('');
  return `<svg class="bar-chart" viewBox="0 0 450 252" role="img" focusable="false" aria-label="${escape(data.map(x => `${x.name}: spent ${money(x.spent, true)}, saved ${money(x.saved, true)}`).join('. '))}">${grid}${columns}</svg>`;
}
