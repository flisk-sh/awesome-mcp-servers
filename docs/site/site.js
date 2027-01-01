// The search, the choice of app and the copy buttons. Without this file the page still shows every server with its line for Claude Code.
import { onKept, keepButton, showCount } from './kept.js';
import { APPS } from './commands.js';

const cards = [...document.querySelectorAll('.card')].map((el) => ({ el, server: JSON.parse(el.dataset.server) }));
const form = document.querySelector('.find');
const q = document.getElementById('q');
const note = document.getElementById('note');
const chosen = (name) => form.elements[name]?.value ?? '';
const ticked = (name) => Boolean(form.elements[name]?.checked);
const period = () => chosen('period') || 'week';
const WORDS = { day: 'today', week: 'this week', month: 'this month', year: 'this year' };
const number = (el, key) => Number(el.dataset[key]) || 0;

async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text); button.textContent = 'Copied';
    // Counted by Flisk Analytics: a person took a line that adds a server.
    if (button.closest('.add')) window.flisk?.('install_copied');
  } catch { button.textContent = 'Not copied'; }
  setTimeout(() => { button.textContent = 'Copy'; }, 1600);
}

function withCopy(box, text, label) {
  const code = Object.assign(document.createElement('code'), { textContent: text, tabIndex: 0 });
  const button = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Copy' });
  button.setAttribute('aria-label', label);
  button.addEventListener('click', () => copy(button, text));
  box.replaceChildren(code, button);
}

function drawApp() {
  const app = APPS[chosen('app')];
  note.textContent = app.note ?? '';
  note.hidden = !app.note;
  for (const { el, server } of cards) {
    const box = el.querySelector('.add');
    const name = el.querySelector('h3').textContent;
    const how = app.add(server);
    if (how?.copy) {
      withCopy(box, how.copy, `Copy the line for ${name}`);
    } else if (how) {
      box.replaceChildren(Object.assign(document.createElement('a'), { className: 'b inv', href: how.link, textContent: `Add to ${app.name}`, ariaLabel: `Add ${name} to ${app.name}` }));
    } else {
      box.replaceChildren(Object.assign(document.createElement('a'), { className: 'quiet', href: el.querySelector('h3 a').href, textContent: `See how to add it to ${app.name}` }));
    }
  }
}

const groups = cards.map(({ el }) => el.parentElement);
const ranked = document.querySelector('#ranked ol');

// "Flisk first" is the page as it was built. Any other order puts every row in one list.
function drawOrder() {
  const by = chosen('sort');
  const key = by === 'gain' ? period() : by;
  if (by === 'flisk') cards.forEach(({ el }, i) => groups[i].append(el));
  else ranked.append(...[...cards].sort((a, b) => number(b.el, key) - number(a.el, key)).map(({ el }) => el));
}

function drawGains() {
  for (const { el } of cards) {
    const link = el.querySelector('.gain');
    if (!link) continue;
    const gain = number(el, period());
    link.hidden = !gain;
    link.textContent = `+${gain.toLocaleString('en-US')} stars ${WORDS[period()]}`;
  }
}

// The address keeps what was chosen, so that a filtered list can be shared. The app is a person's own choice and stays out.
const KEPT = { q: '', show: 'all', sort: 'flisk', period: 'week', lang: '', stars: '0' };
function keep() {
  const p = new URLSearchParams(location.search);
  const put = (key, value) => (value ? p.set(key, value) : p.delete(key));
  for (const [key, start] of Object.entries(KEPT)) {
    const value = key === 'q' ? q.value.trim() : chosen(key);
    put(key, value && value !== start ? value : '');
  }
  for (const key of ['verified', 'rising']) put(key, ticked(key) ? '1' : '');
  history.replaceState(null, '', `${location.pathname}${p.size ? `?${p}` : ''}${location.hash}`);
}

// What the address asks for, such as /?sort=gain&period=month. A value that the page does not offer is left out.
function readAddress() {
  const p = new URLSearchParams(location.search);
  q.value = p.get('q') ?? '';
  for (const key of ['show', 'sort', 'period', 'lang', 'stars']) {
    const field = form.elements[key];
    const values = field?.options ? [...field.options].map((o) => o.value) : [...(field ?? [])].map((r) => r.value);
    if (values.includes(p.get(key))) field.value = p.get(key);
  }
  for (const key of ['verified', 'rising']) if (form.elements[key] && p.get(key) === '1') form.elements[key].checked = true;
}

function drawList() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const show = chosen('show');
  let count = 0;
  for (const { el } of cards) {
    const { maker, access, search, lang, verified } = el.dataset;
    const fits = (show === 'all' || (show === 'free' ? access === 'open' : maker === show)) && words.every((w) => search.includes(w))
      && (!chosen('lang') || lang === chosen('lang')) && number(el, 'stars') >= (Number(chosen('stars')) || 0)
      && (!ticked('verified') || verified === '1') && (!ticked('rising') || number(el, period()) > 0);
    el.hidden = !fits;
    if (fits) count += 1;
  }
  for (const section of document.querySelectorAll('section.group, #ranked')) section.hidden = !section.querySelector('.card:not([hidden])');
  document.getElementById('none').hidden = count > 0;
  document.getElementById('count').textContent = count === cards.length ? '' : `${count} of ${cards.length} servers`;
  keep();
}

form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('change', (e) => {
  if (e.target.name === 'period') drawGains();
  if (e.target.name === 'sort' || e.target.name === 'period') drawOrder();
  if (e.target.name !== 'app') return drawList();
  try { localStorage.setItem('app', e.target.value); } catch { /* a private window: the choice lasts for this visit */ }
  drawApp();
});
q.addEventListener('input', drawList);
const redraw = () => { drawGains(); drawOrder(); drawApp(); drawList(); };
// "reset" fires before the fields are back, and it also forgets the app, which is not a filter: keep it.
form.addEventListener('reset', () => { const app = chosen('app'); setTimeout(() => { form.elements.app.value = app; redraw(); }); });
document.getElementById('clear').addEventListener('click', () => { form.reset(); q.focus(); });

try {
  const last = [...form.elements.app].find((r) => r.value === localStorage.getItem('app'));
  if (last) last.checked = true;
} catch { /* a private window */ }
readAddress();
redraw();
for (const { el, server } of cards) {
  el.querySelector('.who').append(keepButton(server.id, el.querySelector('h3').textContent));
  const box = el.querySelector('.copy');
  withCopy(box, box.textContent, `Copy the card of ${el.querySelector('h3').textContent}`);
}
onKept(showCount);
// The shared bar puts itself first in the page. "Skip to content" has to stay the first Tab stop.
document.body.prepend(document.querySelector('.skip'));
