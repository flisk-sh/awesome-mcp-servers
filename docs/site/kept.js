// The servers a person keeps: a list of ids in this browser and nowhere else (docs/adr/0003). Used by the list and by the cabinet.
const KEY = 'cabinet';
const heard = new Set();
let ids = [];
const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? [...new Set(saved.filter((x) => typeof x === 'string'))] : [];
  } catch { return ids; } // a private window: the cabinet lasts for this page
};
ids = read();
const tell = () => { for (const f of heard) f(ids); };

export const kept = () => ids;
export function keep(next) {
  ids = [...new Set(next)];
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* as above */ }
  tell();
}
export const toggle = (id) => { ids = read(); keep(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]); };
/** Calls f now and after each change, also one in another tab. */
export function onKept(f) { heard.add(f); f(ids); }
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { ids = read(); tell(); } });

export function keepButton(id, name) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'keep' });
  b.addEventListener('click', () => toggle(id));
  onKept((all) => {
    const has = all.includes(id);
    b.textContent = has ? 'Kept' : 'Keep';
    b.setAttribute('aria-pressed', has);
    b.setAttribute('aria-label', `Keep ${name}`);
  });
  return b;
}
/** The number on the button "My cabinet" in the header. */
export function showCount(all) {
  const el = document.getElementById('kept');
  el.textContent = all.length;
  el.hidden = !all.length;
}
