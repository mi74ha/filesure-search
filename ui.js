import { loadCompanies } from './data.js';
import { buildIndex, search, suggest, norm, isGenericOnly } from './search.js';
const $ = id => document.getElementById(id), PAGE = 20;
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
let index, timer, state = {};
// All text goes in as text nodes, so user input and CSV values are never parsed as HTML
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const button = (text, onclick) => el('button', { type: 'button', textContent: text, onclick });

const readURL = () => { const p = new URLSearchParams(location.search); state = { q: (p.get('q') || '').slice(0,120), state: p.get('state') || '', status: p.get('status') || '', show: Math.max(PAGE, +p.get('show') || PAGE) }; $('q').value = state.q; };
function update(change) {
  Object.assign(state, { show: PAGE }, change);
  const p = new URLSearchParams(Object.entries(state).filter(([k, v]) => v && !(k === 'show' && v === PAGE)));
  history.replaceState(null, '', p.size ? '?' + p : location.pathname);
  render();
}
const setQuery = q => { clearTimeout(timer); $('q').value = q; update({ q }); };

function marked(text, words) {
  return text.split(/([A-Za-z0-9]+)/).map(part => {
    const n = norm(part);
    return n && words.includes(n) ? el('mark', { textContent: part }) : part;
  });
}
function card({ row: r, words, viaOld, tier }) {
  const num = r.company_number, typed = state.q.toUpperCase().replace(/[^A-Z0-9]/g,'');
  const at = typed.length >= 4 && (tier === 0 || tier === 2) ? num.indexOf(typed) : -1;
  const copy = button('Copy number', async () => {
    try { await navigator.clipboard.writeText(num); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Copy failed'; }
  });
  copy.setAttribute('aria-label', `Copy company number ${num}`);
  const type = num.slice(-9,-6) === 'PTC' ? 'Private' : num.slice(-9,-6) === 'PLC' ? 'Public' : 'Unknown';
  const facts = { Status: r.status, State: r.state, Incorporated: date.format(new Date(r.incorporated)), Type: type, 'Paid-up capital': money.format(+r.paid_up_capital_inr) };
  return el('li', {},
    el('h2', {}, ...marked(r.name, viaOld ? [] : words)),
    r.old_name ? el('p', { className: 'former' }, 'Formerly ', ...marked(r.old_name, viaOld ? words : [])) : '',
    el('div', { className: 'num' }, el('span', {}, ...(at < 0 ? [num] : [num.slice(0,at), el('mark', { textContent: typed }), num.slice(at+typed.length)])), copy),
    el('dl', {}, ...Object.entries(facts).map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))));
}
function options(id, label, hits) {
  const other = id === 'state' ? 'status' : 'state', counts = {};
  for (const { row } of hits) if (!state[other] || row[other] === state[other]) counts[row[id]] = (counts[row[id]] || 0) + 1;
  const values = [...new Set(index.map(c => c.row[id]))].sort();
  $(id).replaceChildren(new Option(label, ''), ...values.map(v => new Option(`${v} (${counts[v] || 0})`, v)));
  $(id).value = state[id];
}
function render() {
  const q = state.q.trim(), filtered = state.state || state.status;
  const short = q && norm(q).length < 2;
  const hits = !q ? index.map(c => ({ row: c.row, words: [] })) : search(index, q);
  const shown = hits.filter(h => ['state','status'].every(k => !state[k] || h.row[k] === state[k]));
  const idle = !q && !filtered;
  $('filters').hidden = false;
  options('state', 'All states', hits); options('status', 'All statuses', hits);
  $('chips').replaceChildren(...['state','status'].filter(k => state[k]).map(k => { const b = button(`${state[k]} ✕`, () => update({ [k]: '' })); b.setAttribute('aria-label', `Remove ${state[k]} filter`); return b; }), filtered ? button('Clear all', () => update({ state: '', status: '' })) : '');
  const list = idle || short ? [] : shown.slice(0, state.show);
  $('results').replaceChildren(...list.map(card));
  $('more').hidden = idle || short || shown.length <= state.show;
  const note = [];
  if (idle) note.push(el('p', { textContent: `Search ${index.length} companies, or try an example:` }), ...['Bluepeak Infra','Everline Foods','Manthan Logistics','U91543WB1991PTC100411','blupeak infra'].map(x => button(x, () => setQuery(x))));
  else if (short) note.push(el('p', { textContent: /[a-z0-9]/i.test(q) ? 'Type at least 2 characters.' : 'Use letters or numbers. Symbols alone can’t be searched.' }));
  else if (!shown.length && hits.length) note.push(el('p', { textContent: `Your filters are hiding ${hits.length} matching ${hits.length === 1 ? 'company' : 'companies'}.` }), button('Remove filters', () => update({ state: '', status: '' })));
  else if (!hits.length) {
    note.push(el('p', { textContent: isGenericOnly(q) ? 'Add a distinctive word. “Private”, “Limited” and “India” are too common to search alone.' : 'No companies found. Check the spelling or the company number.' }), ...suggest(index, q).map(n => button(n, () => setQuery(n))));
    if (filtered) note.push(button('Remove filters', () => update({ state: '', status: '' })));
  }
  $('notice').replaceChildren(...note);
  $('count').textContent = idle || short ? '' : `${shown.length} ${shown.length === 1 ? 'company' : 'companies'}${shown.length > list.length ? `, showing ${list.length}` : ''}`;
}
async function start() {
  $('count').textContent = 'Loading companies…'; $('notice').replaceChildren();
  try { index = buildIndex(await loadCompanies()); }
  catch { $('count').textContent = 'The company list didn’t load.'; $('notice').replaceChildren(button('Retry', start)); return; }
  readURL(); render();
}
$('q').oninput = e => { clearTimeout(timer); timer = setTimeout(() => update({ q: e.target.value }), 150); };
$('form').onsubmit = e => { e.preventDefault(); setQuery($('q').value); };
for (const id of ['state','status']) $(id).onchange = e => index && update({ [id]: e.target.value });
$('more').onclick = () => update({ show: state.show + PAGE });
start();
