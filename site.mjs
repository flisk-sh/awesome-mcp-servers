// Makes the website mcps.flisk.si in dist/ from docs/servers/: bun site.mjs
// Static files only. Cloudflare serves them without a Worker, so a visit costs no Worker request.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { cardMarkdown, cardOf, short, weeksOf } from './card.mjs';
import { ACCESS, APPS } from './commands.mjs';
import { ADD_URL, GROUPS, groupsOf, readServers } from './list.mjs';

const ICONS = 'https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/';
// The typeface for the cards: one file of flisk-themes at one commit, the same as in https://flisk.si/assets/fonts/flisk-sans.css
const FONT = 'https://raw.githubusercontent.com/flisk-sh/flisk-themes/74f6513ef3cd8a1fc40f27742d69591d3f010536/fonts/flisk-sans/flisk-sans-latin.woff2';
const REPO = 'https://github.com/flisk-sh/awesome-mcp-servers';
const TITLE = 'MCP servers for your AI agent: Flisk MCPs';
const ABOUT = (n) => `${n} MCP servers for Claude, Cursor, VS Code, Codex and Gemini CLI. Choose one, copy one line, and ask. Most need no account.`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MAKER = { flisk: 'By Flisk', official: 'Official', community: 'Community' };

/** The commits of each week as small bars, like the trend line on ranker.flisk.si. */
function spark(weeks) {
  const shown = weeksOf(weeks);
  if (!shown) return '<span class="spark"></span>';
  const most = Math.max(...shown);
  const step = 120 / shown.length;
  return `<svg class="spark" viewBox="0 0 120 36" width="120" height="36" role="img" aria-label="Commits of the last ${shown.length} weeks">${shown.map((n, i) => {
    const tall = n ? Math.max(3, Math.round(34 * n / most)) : 1;
    return `<rect x="${(i * step).toFixed(1)}" y="${36 - tall}" width="${(step * 0.7).toFixed(1)}" height="${tall}"/>`;
  }).join('')}</svg>`;
}

/** The one large number of a row: the best sign of use that we have for this server. */
function figureOf(s, n = {}) {
  if (n.downloads >= 1000) return [short(n.downloads), 'npm a month'];
  if (n.stars >= 50) return [short(n.stars), 'stars'];
  if (n.ms) return [`${n.ms} ms`, 'to answer'];
  if (n.commits >= 20) return [short(n.commits), 'commits'];
  return s.tools ? [String(s.tools.length), s.tools.length === 1 ? 'tool' : 'tools'] : ['', ''];
}

function card(s, maker, n = {}) {
  const data = { id: s.id, url: s.url, access: s.access, command: s.command };
  const picture = s.icon ? `<img src="/icons/${s.icon}.svg" width="40" height="40" alt="" loading="lazy">` : `<span class="letter" aria-hidden="true">${esc(s.name[0])}</span>`;
  const search = [s.name, s.text, s.ask, s.id, maker, ...(s.tools ?? [])].join(' ').toLowerCase();
  const [big, label] = figureOf(s, n);
  const chips = [
    ACCESS[s.access], s.readOnly && 'Read-only', n.licence, n.stars >= 50 && `★ ${short(n.stars)}`, n.contributors >= 3 && `${n.contributors} contributors`,
  ].filter(Boolean).map((c) => `<span>${esc(c)}</span>`).join('') + (n.security === undefined ? '' : `<span class="safe">Security ${n.security.toFixed(1)}</span>`);
  return `<li class="card" id="${s.id}" data-server="${esc(JSON.stringify(data))}" data-maker="${maker}" data-access="${s.access}" data-search="${esc(search)}" data-downloads="${n.downloads ?? 0}" data-stars="${n.stars ?? 0}" data-commits="${(n.weeks ?? []).reduce((a, b) => a + b, 0)}">
<span class="tile">${picture}</span>
<div class="about"><h3><a href="${s.site}">${esc(s.name)}</a> <span class="maker">${MAKER[maker]}</span></h3>
<p>${esc(s.text)}</p>${s.ask ? `\n<p class="ask">“${esc(s.ask)}”</p>` : ''}
<p class="facts">${chips}</p></div>
${spark(n.weeks)}
<p class="figure">${big ? `<strong>${esc(big)}</strong> <small>${label}</small>` : ''}</p>
<div class="foot"><div class="add"><code tabindex="0">${esc(APPS.claude.add(s).copy)}</code></div>
<details class="picture"><summary>${s.tools ? `${s.tools.length} ${s.tools.length === 1 ? 'tool' : 'tools'} and card` : 'Card for a README'}</summary>${s.tools ? `<p class="tools">${s.tools.map((x) => `<code>${esc(x)}</code>`).join(' ')}</p>` : ''}<img src="/card/${s.id}.svg" width="380" height="200" alt="The card of ${esc(s.name)}" loading="lazy"><div class="copy"><code tabindex="0">${esc(cardMarkdown(s))}</code></div></details></div>
</li>`;
}

const pills = (name, choices) => `<div class="pills">${choices.map(([id, text], i) => `<label><input type="radio" name="${name}" value="${id}"${i ? '' : ' checked'}><span>${text}</span></label>`).join('')}</div>`;

export function page(all, stats = {}) {
  const groups = groupsOf(all);
  const tiles = groups.filter((g) => g.by === 'flisk').flatMap((g) => g.items).filter((s) => s.icon).slice(0, 9);
  const numbers = [[all.length, 'Servers listed'], [all.filter((s) => s.access === 'open').length, 'Need no account'], [all.filter((s) => GROUPS.find((g) => g.title === s.group).by === 'flisk').length, 'Made by Flisk']];
  const facts = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'MCP servers', numberOfItems: all.length, itemListElement: all.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `https://mcps.flisk.si/#${s.id}` })) };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE}</title>
<meta name="description" content="${ABOUT(all.length)}">
<link rel="canonical" href="https://mcps.flisk.si/">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff7e3">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Flisk MCPs">
<meta property="og:title" content="Give your AI agent new tools">
<meta property="og:description" content="${ABOUT(all.length)}">
<meta property="og:url" content="https://mcps.flisk.si/">
<meta property="og:image" content="https://mcps.flisk.si/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=2">
<link rel="stylesheet" href="/site.css" data-flisk-bar-font>
<script type="application/ld+json">${JSON.stringify(facts).replace(/</g, '\\u003c')}</script>
<script defer data-domain="mcps.flisk.si" src="https://analytics.flisk.si/a.js"></script>
<script src="https://flisk.si/assets/bar.js" data-product="Flisk MCPs" data-icon="/icon.svg" data-text="Tools for your AI agent." defer></script>
<script src="https://flisk.si/assets/footer.js" defer></script>
<script type="module" src="/site.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<main id="main">
<header class="hero">
<div class="pitch">
<p class="eyebrow">Flisk MCPs</p>
<h1>Give your agent new tools. One line each.</h1>
<p class="lede">${all.length} MCP servers. Choose one, copy one line, and ask.</p>
<p class="actions"><a class="go" href="#board">Browse servers</a> <a class="plain" href="#add">Add yours, free</a></p>
</div>
<ul class="tiles" aria-hidden="true">${tiles.map((s) => `<li><img src="/icons/${s.icon}.svg" width="48" height="48" alt=""></li>`).join('')}</ul>
</header>
<dl class="numbers">${numbers.map(([n, what]) => `<div><dt>${what}</dt><dd>${n}</dd></div>`).join('')}</dl>
<form class="find" role="search" id="board">
<label class="hidden" for="q">Search the servers</label>
<input id="q" type="search" placeholder="Search: website, email, Figma" autocomplete="off">
<div class="bar">
<fieldset><legend>Rank by</legend>${pills('sort', [['flisk', 'Flisk first'], ['downloads', 'Downloads'], ['stars', 'Stars'], ['commits', 'Active']])}</fieldset>
<fieldset><legend>Show</legend>${pills('show', [['all', 'All'], ['free', 'No account'], ...[['flisk', 'By Flisk'], ['official', 'Official'], ['community', 'Community']].filter(([by]) => groups.some((g) => g.by === by))])}</fieldset>
<fieldset><legend>Your app</legend>${pills('app', Object.entries(APPS).map(([id, a]) => [id, a.name]))}</fieldset>
</div>
<p id="note" class="note" hidden></p>
<p id="count" class="note" role="status"></p>
</form>
<section id="ranked" hidden><h2 class="hidden">Ranked servers</h2><ol class="cards"></ol></section>
${groups.map((g) => `<section class="group">
<h2>${esc(g.title)}</h2>${g.about ? `\n<p class="note">${esc(g.about)}</p>` : ''}
<ol class="cards">
${g.items.map((s) => card(s, g.by, stats[s.id])).join('\n')}
</ol>
</section>`).join('\n')}
<p id="none" hidden>No server matches that. <button type="button" id="clear">Show all</button></p>
<section class="more" id="add">
<h2>Add your server</h2>
<p>Fill in one small file on GitHub. There is nothing to install. After we merge it, your server is on this page and in the list on GitHub, and it gets a card like this one for your README.</p>
<p><img class="show" src="/card/citable.svg" width="570" height="300" alt="The card of Get My Site Found by AI" loading="lazy"></p>
<p><a class="go" href="${esc(ADD_URL)}">Add a server</a> <a href="${REPO}/blob/main/CONTRIBUTING.md">What we accept, and each field</a></p>
</section>
<section class="more">
<h2>Before you use a server</h2>
<p>A server can see what your agent sends to it, and its answers can steer the agent. Add only servers you trust, and read what a tool wants to do before you allow it. Read-only means that the server marks all its tools as read-only.</p>
<p>The list is on <a href="${REPO}">GitHub</a>. The same list for a program: <a href="/servers.json">servers.json</a>.</p>
<p>The typeface, Flisk Sans, loads from GitHub (raw.githubusercontent.com), which receives your IP address.</p>
</section>
</main>
</body>
</html>
`;
}

const notFound = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found: Flisk MCPs</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=2">
<link rel="stylesheet" href="/site.css" data-flisk-bar-font>
<script src="https://flisk.si/assets/bar.js" data-product="Flisk MCPs" data-icon="/icon.svg" data-text="Tools for your AI agent." defer></script>
<script src="https://flisk.si/assets/footer.js" defer></script>
</head>
<body><main class="hero"><h1>No page here</h1><p>The address may be old or mistyped. <a href="/">See all MCP servers</a></p></main></body>
</html>
`;

export const llms = (all) => `# Flisk MCPs

> ${ABOUT(all.length)}

An MCP server gives an AI agent tools. "No account" servers answer at once. The whole list as JSON: https://mcps.flisk.si/servers.json

${groupsOf(all).map((g) => `## ${g.title}

${g.items.map((s) => `- [${s.name}](${s.site}): ${s.text} ${ACCESS[s.access]}. Add to Claude Code: \`${APPS.claude.add(s).copy}\``).join('\n')}`).join('\n\n')}

## Links

- Source: ${REPO}
- Add a server: one file in docs/servers/, see ${REPO}/blob/main/CONTRIBUTING.md
- All Flisk products: https://flisk.si
`;

/** The numbers that .github/workflows/stats.yml keeps on the branch "stats". Without them the cards have no numbers, and the site still deploys. */
function readStats() {
  try {
    if (existsSync('stats.json')) return JSON.parse(readFileSync('stats.json', 'utf8')); // to try a change on your computer
    execFileSync('git', ['fetch', '--quiet', '--depth=1', 'origin', 'stats'], { stdio: 'ignore' });
    return JSON.parse(execFileSync('git', ['show', 'FETCH_HEAD:stats.json'], { encoding: 'utf8' }));
  } catch {
    console.log('No numbers for the cards: the branch "stats" could not be read');
    return { servers: {} };
  }
}

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url}: GitHub answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const here = (p) => new URL(p, import.meta.url);
  const servers = readServers();
  rmSync(here('dist'), { recursive: true, force: true });
  mkdirSync(here('dist/icons'), { recursive: true });
  cpSync(here('docs/site'), here('dist'), { recursive: true });
  cpSync(here('commands.mjs'), here('dist/commands.js'));
  const write = (name, body) => writeFileSync(here(`dist/${name}`), body);
    write('404.html', notFound);
  write('llms.txt', llms(servers));
  write('servers.json', JSON.stringify({ servers }, null, 1));
  // The icons have one source, flisk-emoji, so they are fetched for each build and not kept here.
  const names = [...new Set(servers.flatMap((s) => s.icon ?? []))];
  const icons = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await get(`${ICONS}small/${n}.svg`)])));
  for (const [n, body] of Object.entries(icons)) write(`icons/${n}.svg`, body);
  write('icon.svg', await get(`${ICONS}flisk-mcp.svg`));
  const font = (await get(FONT)).toString('base64');
  const { servers: stats, date } = readStats();
  const day = date && new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  write('index.html', page(servers, stats));
  mkdirSync(here('dist/card'), { recursive: true });
  const by = { flisk: 'By Flisk', official: 'Official', community: 'Community' };
  for (const s of servers) write(`card/${s.id}.svg`, cardOf(s, { by: by[GROUPS.find((g) => g.title === s.group).by], icon: icons[s.icon]?.toString(), font, stats: stats[s.id], date: day }));
  console.log(`dist/: ${servers.length} servers, ${names.length} icons`);
}
