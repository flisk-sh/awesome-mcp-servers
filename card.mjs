// The card of a server: a picture for a README, at mcps.flisk.si/card/<id>.svg (docs/adr/0002).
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

export function cardOf(s, { by, icon, font }) {
  const X = 272;
  const room = W - X - 40;
  const colour = colourOf(s.id, icon);
  const size = linesOf(s.text, 26, room).length > 3 ? 23 : 26;
  const lines = linesOf(s.text, size, room);
  const facts = [ACCESS[s.access], s.readOnly && 'Read-only'].filter(Boolean).join(', ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
  const picture = icon ? icon.replace(/<svg\b([^>]*)>/, (_, a) => `<svg${a.replace(/\s(?:width|height|x|y|role|aria-label)="[^"]*"/g, '')} x="44" y="128" width="144" height="144">`)
    : `<text x="116" y="240" font-size="120" text-anchor="middle" fill="${colour}">${esc(s.name[0])}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${s.name}, an MCP server. ${s.text} ${by}. ${facts}.`)}">
<style>
@font-face { font-family: F; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; }
svg { --page: #fff; --ink: #10251f; --soft: #4b6058; --line: #dbe5df; --tint: .13; }
@media (prefers-color-scheme: dark) { svg { --page: #131416; --ink: #f1f3f2; --soft: #a3aaa7; --line: #2c2f33; --tint: .17; } }
text { font-family: F, system-ui, sans-serif; font-weight: 450; fill: var(--ink); }
text[fill] { fill: ${colour}; }
.soft { fill: var(--soft); }
</style>
<clipPath id="card"><rect width="${W}" height="${H}" rx="28"/></clipPath>
<g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="var(--page)"/><rect width="232" height="${H}" fill="${colour}" style="opacity: var(--tint)"/></g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="27" fill="none" stroke="var(--line)" stroke-width="2"/>
${picture}
<text x="${X}" y="88" font-size="${sizeFor(s.name, 46, room)}" letter-spacing="-0.7">${esc(s.name)}</text>
${lines.map((line, i) => `<text x="${X}" y="${138 + i * Math.round(size * 1.36)}" font-size="${size}" class="soft">${esc(line)}</text>`).join('\n')}
<path d="M${X} 312H720" stroke="var(--line)" stroke-width="2"/>
<text x="${X}" y="355" font-size="22">${esc(facts)}</text>
<text x="720" y="355" font-size="22" text-anchor="end" class="soft">mcps.flisk.si</text>
</svg>
`;
}

export const cardMarkdown = (s) => `[![${s.name.replace(/[[\]\\]/g, '')} MCP server](https://mcps.flisk.si/card/${s.id}.svg)](https://mcps.flisk.si/#${s.id})`;
