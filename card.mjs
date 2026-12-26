// The card of a server, with its numbers: a picture for a README, at mcps.flisk.si/card/<id>.svg (docs/adr/0002).
// GitHub shows an SVG as a picture, so nothing in it can load from elsewhere: the typeface and the icon are inside.
import { ACCESS } from './commands.mjs';

const W = 760;
const H = 400;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// How wide the characters 32 to 126 of Flisk Sans 450 are at 100px. Measured once in Chrome, so that a build needs no font library.
const WIDTHS = '22 32 46 60 60 104 72 28 48 48 42 60 32 46 32 40 62 46 58 62 66 62 62 58 62 62 32 32 60 60 60 52 96 70 66 66 68 60 58 70 72 28 50 70 56 92 72 72 66 72 68 66 66 72 70 100 72 68 64 48 40 48 60 60 30 52 57 50 57 54 42 57 56 26 26 56 26 84 56 56 57 57 38 50 42 56 54 76 54 54 48 48 26 48 60'.split(' ').map(Number);
/** A character that is not in the table counts as a wide one, so a text can end up smaller, but never too long. */
export const widthOf = (text, size) => [...text].reduce((sum, c) => sum + (WIDTHS[c.codePointAt(0) - 32] ?? 100), 0) * size / 100;
const sizeFor = (text, max, room) => Math.min(max, Math.floor(max * room / widthOf(text, max)));

/** The text in lines that fit the room. */
export function linesOf(text, size, room) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (widthOf(longer, size) <= room || !lines.at(-1)) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** The one colour of a card: the strongest in the icon, or for a server without one a quiet colour from its name. */
export function colourOf(id, icon = '') {
  const strength = (hex) => { const rgb = [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)); return Math.max(...rgb) - Math.min(...rgb); };
  const [best] = [...icon.matchAll(/stop-color="#([0-9a-f]{6})"/gi)].map(([, hex]) => hex).sort((a, b) => strength(b) - strength(a));
  if (best && strength(best) > 60) return `#${best}`;
  const hue = [...id].reduce((sum, c) => (sum * 31 + c.codePointAt(0)) % 360, 7);
  return `hsl(${hue} 45% 50%)`;
}

export const short = (n) => {
  if (n < 1000) return String(n);
  const [size, letter] = n < 999_500 ? [n / 1000, 'k'] : [n / 1_000_000, 'M'];
  return `${size < 99.95 ? size.toFixed(1).replace('.0', '') : Math.round(size)}${letter}`;
};

/** The three numbers that say most about a server. A number that is too small to mean something is left out. */
export function numbersOf(s, stats = {}) {
  return [
    stats.downloads >= 1000 && [short(stats.downloads), 'npm / month'],
    stats.stars >= 50 && [short(stats.stars), 'stars'],
    stats.ms && [`${stats.ms} ms`, 'to answer'],
    stats.contributors >= 3 && [short(stats.contributors), 'contributors'],
    stats.commits >= 20 && [short(stats.commits), 'commits'],
    s.access === 'open' && s.tools && [String(s.tools.length), s.tools.length === 1 ? 'tool' : 'tools'],
  ].filter(Boolean).slice(0, 3);
}

/** The weeks since the project began, at most 26 and at least 8. undefined when nothing happened in them. */
export function weeksOf(weeks = []) {
  const first = weeks.findIndex(Boolean);
  return first < 0 ? undefined : weeks.slice(Math.max(0, Math.min(first, weeks.length - 8)));
}

function chartOf(weeks, colour) {
  const [left, top, width, height] = [486, 206, 234, 62];
  const step = width / weeks.length;
  const most = Math.max(...weeks, 1);
  return weeks.map((n, i) => {
    const tall = n ? Math.max(4, Math.round(height * n / most)) : 2;
    return `<rect x="${(left + i * step).toFixed(1)}" y="${top + height - tall}" width="${(step - Math.max(3, step / 4)).toFixed(1)}" height="${tall}" rx="1.5" fill="${n ? colour : 'var(--line)'}"/>`;
  }).join('');
}

/** The last line: the security score with a shield, and the day of the numbers. The colour repeats what the number says. */
function bottomOf(numbers, security, date) {
  if (security === undefined) return `<text x="40" y="364" font-size="22" class="soft">${numbers.length && date ? `Numbers of ${esc(date)}` : 'An MCP server for your AI agent'}</text>`;
  const colour = security >= 7 ? '#1c9c64' : security >= 4 ? '#c27c0e' : '#d14343';
  return `<path d="M51 341l11 4v8c0 7-4.600 12-11 15c-6.400-3-11-8-11-15v-8z" fill="${colour}"/>${security < 7 ? '' : '<path d="M46 354.500l3.600 3.600l6.800-7.200" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>'}`
    + `<text x="74" y="364" font-size="22">Security ${security.toFixed(1)} / 10</text><text x="${Math.round(74 + widthOf(`Security ${security.toFixed(1)} / 10`, 22) + 14)}" y="364" font-size="22" class="soft">OpenSSF${date ? `, ${esc(date)}` : ''}</text>`;
}

export function cardOf(s, { by, icon, font, stats, date }) {
  const colour = colourOf(s.id, icon);
  const numbers = numbersOf(s, stats);
  const weeks = weeksOf(stats?.weeks);
  const facts = [by, ACCESS[s.access], s.readOnly && 'Read-only', stats?.licence].filter(Boolean).join('  ·  ');
  // Two lines when there are numbers below them. Without numbers the sentence has the room.
  const most = numbers.length ? 2 : 4;
  let size = numbers.length ? 25 : 30;
  while (linesOf(s.text, size, 680).length > most) size -= 1;
  const picture = icon ? icon.replace(/<svg\b([^>]*)>/, (_, a) => `<svg${a.replace(/\s(?:width|height|x|y|role|aria-label)="[^"]*"/g, '')} x="50" y="42" width="60" height="60">`)
    : `<text x="80" y="88" font-size="46" text-anchor="middle" fill="${colour}">${esc(s.name[0])}</text>`;
  const spoken = [`${s.name}, an MCP server.`, s.text, `${facts}.`, ...numbers.map(([n, what]) => `${n} ${what}.`), stats?.security !== undefined && `Security ${stats.security.toFixed(1)} of 10, by OpenSSF Scorecard.`].filter(Boolean).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(spoken)}">
<style>
@font-face { font-family: F; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; }
svg { --page: #fff; --ink: #10251f; --soft: #4b6058; --line: #dbe5df; --tint: .13; }
@media (prefers-color-scheme: dark) { svg { --page: #131416; --ink: #f1f3f2; --soft: #a3aaa7; --line: #2f3337; --tint: .2; } }
text { font-family: F, system-ui, sans-serif; font-weight: 450; fill: var(--ink); }
text[fill] { fill: ${colour}; }
.soft { fill: var(--soft); }
</style>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="27" fill="var(--page)" stroke="var(--line)" stroke-width="2"/>
<rect x="40" y="32" width="80" height="80" rx="20" fill="${colour}" style="opacity: var(--tint)"/>
${picture}
<text x="140" y="70" font-size="${sizeFor(s.name, 40, 580)}" letter-spacing="-0.6">${esc(s.name)}</text>
<text x="140" y="104" font-size="${sizeFor(facts, 23, 580)}" class="soft">${esc(facts)}</text>
${linesOf(s.text, size, 680).map((line, i) => `<text x="40" y="${(numbers.length ? 152 : 170) + i * Math.round(size * 1.32)}" font-size="${size}">${esc(line)}</text>`).join('\n')}
${numbers.map(([n, what], i) => `<text x="${40 + i * 146}" y="258" font-size="${sizeFor(n, 42, 134)}" letter-spacing="-0.6">${esc(n)}</text><text x="${40 + i * 146}" y="290" font-size="22" class="soft">${esc(what)}</text>`).join('\n')}
${weeks ? `${chartOf(weeks, colour)}<text x="486" y="290" font-size="22" class="soft">Commits, ${weeks.length} weeks</text>` : ''}
<path d="M40 322H720" stroke="var(--line)" stroke-width="2"/>
${bottomOf(numbers, stats?.security, date)}
<text x="720" y="364" font-size="22" text-anchor="end">mcps.flisk.si</text>
</svg>
`;
}

export const cardMarkdown = (s) => `[![${s.name.replace(/[[\]\\]/g, '')} MCP server](https://mcps.flisk.si/card/${s.id}.svg)](https://mcps.flisk.si/#${s.id})`;
