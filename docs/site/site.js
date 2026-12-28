// The search, the choice of app and the copy buttons. Without this file the page still shows every server with its line for Claude Code.
import { onKept, keepButton, showCount } from './kept.js';
import { APPS } from './commands.js';

const cards = [...document.querySelectorAll('.card')].map((el) => ({ el, server: JSON.parse(el.dataset.server) }));
const form = document.querySelector('.find');
const q = document.getElementById('q');
const note = document.getElementById('note');
const chosen = (name) => form.elements[name].value;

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
  if (by === 'flisk') cards.forEach(({ el }, i) => groups[i].append(el));
  else ranked.append(...[...cards].sort((a, b) => b.el.dataset[by] - a.el.dataset[by]).map(({ el }) => el));
}

function drawList() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const show = chosen('show');
  let count = 0;
  for (const { el } of cards) {
    const { maker, access, search } = el.dataset;
    const fits = (show === 'all' || (show === 'free' ? access === 'open' : maker === show)) && words.every((w) => search.includes(w));
    el.hidden = !fits;
    if (fits) count += 1;
  }
  for (const section of document.querySelectorAll('section.group, #ranked')) section.hidden = !section.querySelector('.card:not([hidden])');
  document.getElementById('none').hidden = count > 0;
  document.getElementById('count').textContent = count === cards.length ? '' : `${count} of ${cards.length} servers`;
}

form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('change', (e) => {
  if (e.target.name === 'sort') drawOrder();
  if (e.target.name !== 'app') return drawList();
  try { localStorage.setItem('app', e.target.value); } catch { /* a private window: the choice lasts for this visit */ }
  drawApp();
});
q.addEventListener('input', drawList);
document.getElementById('clear').addEventListener('click', () => { form.reset(); drawOrder(); drawApp(); drawList(); q.focus(); });

try {
  const last = [...form.elements.app].find((r) => r.value === localStorage.getItem('app'));
  if (last) last.checked = true;
} catch { /* a private window */ }
drawOrder();
drawApp();
drawList();
for (const { el, server } of cards) {
  el.querySelector('.who').append(keepButton(server.id, el.querySelector('h3').textContent));
  const box = el.querySelector('.copy');
  withCopy(box, box.textContent, `Copy the card of ${el.querySelector('h3').textContent}`);
}
onKept(showCount);
// The shared bar puts itself first in the page. "Skip to content" has to stay the first Tab stop.
document.body.prepend(document.querySelector('.skip'));
