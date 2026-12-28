// The cabinet: the servers you keep on a shelf, and one block that adds them all to your app (docs/adr/0003).
import { kitOf } from './commands.js';
import { keep, keepButton, kept, onKept, showCount, toggle } from './kept.js';

const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside); return el; };
const rows = [...document.querySelectorAll('#rack li')].map((el) => ({ el, server: JSON.parse(el.dataset.server), name: el.dataset.name }));
const byId = new Map(rows.map((r) => [r.server.id, r]));
const mine = () => kept().filter((id) => byId.has(id)); // a server can leave the list

const SETS = [
  ['Launch a website', ['citable', 'mail-score', 'link-preview', 'pages']],
  ['Check my code', ['pin-check', 'real-package', 'eol-check', 'readme-score']],
  ['Plan a trip', ['flisk-maps', 'flisk-search']],
];
const SLOTS = 12;

let app = 'claude';
try { app = localStorage.getItem('app') ?? app; } catch { /* a private window */ }
const tabs = [...document.querySelectorAll('.tabs [data-app]')];
if (!tabs.some((t) => t.dataset.app === app)) app = 'claude';

function drawShelf() {
  const ids = mine();
  const slots = ids.map((id) => {
    const { el, name } = byId.get(id);
    const out = make('button', { type: 'button', className: 'out', textContent: '×' });
    out.setAttribute('aria-label', `Take ${name} out`);
    out.addEventListener('click', () => { toggle(id); $('q').focus({ preventScroll: true }); });
    return make('li', {}, el.querySelector('.logo').cloneNode(true), make('a', { href: `/#${id}`, textContent: name }), out);
  });
  // Empty places up to a full board, so it looks like a cabinet and not like a list.
  const places = Math.max(ids.length ? SLOTS : SLOTS - 4, Math.ceil(ids.length / 4) * 4);
  while (slots.length < places) { const e = make('li', { className: 'free' }); e.setAttribute('aria-hidden', 'true'); slots.push(e); }
  $('shelf').replaceChildren(...slots);
  $('empty').hidden = ids.length > 0;
  $('sets').hidden = ids.length > 0;
  $('share').hidden = !ids.length;
}

function drawKit() {
  const { where, file, text, link, fits, leftOut, needsKey } = kitOf(app, mine().map((id) => byId.get(id).server));
  for (const t of tabs) t.setAttribute('aria-pressed', t.dataset.app === app);
  const names = (list) => list.map((s) => byId.get(s.id).name).join(', ');
  $('where').textContent = text || link ? where : '';
  $('block').textContent = text || (link && fits.map((s) => byId.get(s.id).name).join('\n')) || (mine().length ? 'None of your servers can be added here this way.' : 'Keep a server, and its line appears here.');
  $('copy').disabled = !text;
  $('copy').hidden = Boolean(link);
  $('open').hidden = !link;
  if (link) $('open').href = link;
  $('save').hidden = !file || !text;
  const notes = [];
  if (needsKey.length) notes.push(`Put your own key in place of YOUR_KEY: ${names(needsKey)}.`);
  if (leftOut.length) notes.push(`Not in this block, because this app cannot add it this way: ${names(leftOut)}. Their pages say how.`);
  $('left-out').replaceChildren(...notes.map((textContent) => make('li', { textContent })));
}

async function copy(button, text) {
  const label = button.dataset.label ??= button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Not copied'; }
  setTimeout(() => { button.textContent = label; }, 1600);
}
$('copy').addEventListener('click', async () => { await copy($('copy'), $('block').textContent); if ($('copy').textContent === 'Copied') window.flisk?.('install_copied'); });
$('open').addEventListener('click', () => window.flisk?.('install_copied'));
$('share').addEventListener('click', () => copy($('share'), `${location.origin}/cabinet/#${mine().join(',')}`));
$('save').addEventListener('click', () => {
  const { file, text } = kitOf(app, mine().map((id) => byId.get(id).server));
  const href = URL.createObjectURL(new Blob([`${text}\n`], { type: 'application/json' }));
  make('a', { href, download: file }).click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
});
for (const t of tabs) t.addEventListener('click', () => {
  app = t.dataset.app;
  try { localStorage.setItem('app', app); } catch { /* a private window */ }
  drawKit();
});

$('sets').append(...SETS.map(([name, ids]) => {
  const b = make('button', { type: 'button', className: 'b', textContent: name });
  b.addEventListener('click', () => keep([...kept(), ...ids.filter((id) => byId.has(id))]));
  return b;
}));
for (const { el, server, name } of rows) el.append(keepButton(server.id, name));
$('q').addEventListener('input', () => {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean);
  for (const { el } of rows) el.hidden = !words.every((w) => el.dataset.search.includes(w));
  $('none').hidden = rows.some(({ el }) => !el.hidden);
});

// A link with a set never changes a cabinet by itself: it names the servers and asks.
function drawShared() {
  const ids = [...new Set(location.hash.slice(1).split(','))].filter((id) => byId.has(id) && !kept().includes(id));
  $('shared').hidden = !ids.length;
  $('shared').firstElementChild.textContent = `This link has ${ids.length === 1 ? 'a server' : `${ids.length} servers`} for you: ${ids.map((id) => byId.get(id).name).join(', ')}.`;
  return ids;
}
const done = () => { history.replaceState(null, '', location.pathname); drawShared(); };
$('take').addEventListener('click', () => { keep([...kept(), ...drawShared()]); done(); });
$('leave').addEventListener('click', done);
addEventListener('hashchange', drawShared);

onKept(() => { drawShelf(); drawKit(); });
onKept(showCount);
drawShared();
// The shared bar puts itself first in the page. "Skip to content" has to stay the first Tab stop.
document.body.prepend(document.querySelector('.skip'));
