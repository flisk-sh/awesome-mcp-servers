// Makes the website mcps.flisk.si in dist/ from docs/servers/: bun site.mjs
// Static files only. Cloudflare serves them without a Worker, so a visit costs no Worker request.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { cardMarkdown, cardOf, short, weeksOf } from './card.mjs';
import { ACCESS, APPS, kitsData } from './commands.mjs';
import { shownServers } from './gate.mjs';
import { ADD_URL, GROUPS, groupsOf, RANKS, repoOf } from './list.mjs';
import { weeksFrom } from './ranker.mjs';
import { similar } from './similar.mjs';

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
  if (!shown) return '';
  const most = Math.max(...shown);
  const step = 120 / shown.length;
  return `<svg class="spark" viewBox="0 0 120 36" width="96" height="29" role="img" aria-label="Commits of the last ${shown.length} weeks">${shown.map((n, i) => {
    const tall = n ? Math.max(3, Math.round(34 * n / most)) : 1;
    return `<rect x="${(i * step).toFixed(1)}" y="${36 - tall}" width="${(step * 0.7).toFixed(1)}" height="${tall}"/>`;
  }).join('')}</svg>`;
}

/** The one large number of a card: the best sign of use that we have for this server. */
function figureOf(s, n = {}) {
  if (n.downloads >= 1000) return [short(n.downloads), 'npm a month'];
  if (n.stars >= 50) return [short(n.stars), 'stars'];
  if (n.ms) return [`${n.ms} ms`, 'to answer'];
  if (n.commits >= 20) return [short(n.commits), 'commits'];
  return s.tools ? [String(s.tools.length), s.tools.length === 1 ? 'tool' : 'tools'] : ['', ''];
}

// The picture of a Flisk server is its icon. Others get their first letter: we do not copy logos.
const logo = (s, size = 26) => `<span class="logo">${s.icon ? `<img src="/icons/${s.icon}.svg" width="${size}" height="${size}" alt="" loading="lazy">` : `<span aria-hidden="true">${esc(s.name[0])}</span>`}</span>`;
const dataOf = (s) => esc(JSON.stringify({ id: s.id, url: s.url, access: s.access, command: s.command }));
const searchOf = (s, maker) => esc([s.name, s.text, s.ask, s.id, maker, ...(s.tools ?? [])].join(' ').toLowerCase());

// Shown by site.css while the pointer or the keyboard rests on the card.
const beside = (others) => (others.length ? `\n<div class="sim"><p class="cap">Similar</p>${others.map((o) => `<a href="${o.site}"><b>${esc(o.name)}</b><span>${esc(o.text)}</span></a>`).join('')}</div>` : '');

function card(s, maker, n = {}, others = []) {
  const [big, label] = figureOf(s, n);
  const chips = [
    ACCESS[s.access], s.readOnly && 'Read-only', n.licence, n.stars >= 50 && `★ ${short(n.stars)}`, n.contributors >= 3 && `${n.contributors} contributors`,
  ].filter(Boolean).map((c) => `<span>${esc(c)}</span>`).join('') + (n.slug && PERIODS.some(([id]) => n[id]) ? `<a class="gain" href="https://ranker.flisk.si/p/${n.slug}"${n.week ? '' : ' hidden'}>+${(n.week ?? 0).toLocaleString('en-US')} stars this week</a>` : '') + (n.verified ? '<span class="safe">&#10003; Verified</span>' : '')
    + (repoOf(s) ? `<button type="button" class="readme" data-repo="${esc(repoOf(s))}" data-name="${esc(s.name)}" hidden>README</button>` : '')
    + (s.rank ? `<span class="rank ${s.rank}">${RANKS[s.rank].name}</span>` : '') + (n.security === undefined ? '' : `<span class="safe">Security ${n.security.toFixed(1)}</span>`);
  return `<li class="card" id="${s.id}" data-server="${dataOf(s)}" data-maker="${maker}" data-access="${s.access}" data-search="${searchOf(s, maker)}" data-downloads="${n.downloads ?? 0}" data-stars="${n.stars ?? 0}" data-week="${n.week ?? 0}" data-commits="${(n.weeks ?? []).reduce((a, b) => a + b, 0)}" data-lang="${esc(n.language ?? '')}" data-verified="${n.verified ? 1 : 0}" data-day="${n.day ?? 0}" data-month="${n.month ?? 0}" data-year="${n.year ?? 0}">
<div class="who">${logo(s)}<div><h3><a href="${s.site}" data-flisk-event="project_opened">${esc(s.name)}</a></h3><span class="cap">${MAKER[maker]}</span></div><p class="figure">${big ? `<strong>${esc(big)}</strong> <small>${label}</small>` : ''}${spark(n.weeks)}</p></div>
<p>${esc(s.text)}</p>${s.ask ? `\n<p class="quote">“${esc(s.ask)}”</p>` : ''}
<p class="facts">${chips}</p>
<div class="add"><code tabindex="0">${esc(APPS.claude.add(s).copy)}</code></div>
<details class="picture"><summary>${s.tools ? `${s.tools.length} ${s.tools.length === 1 ? 'tool' : 'tools'} and card` : 'Card for a README'}</summary>${s.tools ? `<p class="tools">${s.tools.map((x) => `<code>${esc(x)}</code>`).join(' ')}</p>` : ''}<img src="/card/${s.id}.svg" width="380" height="200" alt="The card of ${esc(s.name)}" loading="lazy"><div class="copy"><code tabindex="0">${esc(cardMarkdown(s))}</code></div></details>${beside(others)}
</li>`;
}

const pills = (name, choices, first = choices[0][0]) => `<div class="pills">${choices.map(([id, text]) => `<label><input type="radio" name="${name}" value="${id}"${id === first ? ' checked' : ''}><span>${text}</span></label>`).join('')}</div>`;

// The head and the header of both pages. The shared header and footer of Flisk are bar.js and footer.js.
function shell({ title, about, path, index = true, scripts = '', body, facts = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">${index ? `\n<link rel="canonical" href="https://mcps.flisk.si${path}">` : '\n<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Flisk MCPs">
<meta property="og:title" content="Give your AI agent new tools">
<meta property="og:description" content="${about}">
<meta property="og:url" content="https://mcps.flisk.si${path}">
<meta property="og:image" content="https://mcps.flisk.si/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=2">
<script src="/theme.js"></script>
<link rel="stylesheet" href="/site.css" data-flisk-bar-font>${facts}
<script type="module" src="/switch.js"></script>
<script defer data-domain="mcps.flisk.si" src="https://analytics.flisk.si/a.js"></script>
<script src="https://flisk.si/assets/bar.js" data-product="Flisk MCPs" data-icon="/icon.svg" data-text="Tools for your AI agent." defer></script>
<script src="https://flisk.si/assets/footer.js" defer></script>${scripts}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="/">MCPs</a><nav aria-label="Flisk MCPs"><a href="/#board">Servers</a><a href="/#one">One address</a><a href="/#add">Add yours</a><a href="https://skills.flisk.si">Skills</a><a href="https://apps.flisk.si">Apps</a><a href="https://agents.flisk.si">Agents</a></nav><button type="button" class="theme" id="theme" aria-label="Light colours" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><a class="b inv cta" href="/cabinet/"${path === '/cabinet/' ? ' aria-current="page"' : ''}>My cabinet<span id="kept" hidden></span></a></header>
<main id="main">
${body}
</main>
</body>
</html>
`;
}

/** The questions in the picture on top, each with the tool that answers it. A test checks that the server has that tool. */
export const ASKS = [['citable', 'check_site'], ['flisk-maps', 'plan_day_out'], ['mail-score', 'check_email_domain'], ['eol-check', 'check_eol'], ['link-preview', 'check_link_preview'], ['real-package', 'check_packages'], ['build-me-an-app', 'plan_app']];

function hero(all) {
  const rows = ASKS.flatMap(([id, tool]) => { const s = all.find((x) => x.id === id); return s ? [{ ...s, tool }] : []; });
  return `<section class="hero"><div class="wrap"><div class="stage" id="stage"><svg class="wires" aria-hidden="true"></svg>
<div class="copy-in"><h1>Give your agent <span class="px">new tools</span></h1>
<p class="lede">${all.length} MCP servers. Choose one, copy one line, and ask.</p>
<p class="acts"><a class="b inv" href="#board">Browse servers</a><a class="b" href="/cabinet/">Open my cabinet</a></p></div>
<div class="flow" aria-hidden="true"><div class="node"><span class="ball" id="app"><svg width="38" height="38" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M11 10 4 17l7 7M23 10l7 7-7 7M19 7l-4 20"/></svg></span><b>Your agent</b><span class="cap">Any app</span></div><span class="key" id="key">One line</span><span class="tile" id="tile"><img src="/icon.svg" width="150" height="150" alt=""></span></div>
<p class="say" id="say">${rows[0] ? `<b>${esc(rows[0].name)}</b> runs ${rows[0].tool}` : ''}</p>
<div class="asks"><p class="cap">You ask</p><ul>${rows.map((s, i) => `<li><button type="button" class="ask${i ? '' : ' on'}" aria-pressed="${!i}" data-name="${esc(s.name)}" data-tool="${s.tool}">${logo(s, 24)}<b>${esc(s.ask)}</b><span>${esc(s.name)}</span></button></li>`).join('')}</ul></div>
</div></div></section>`;
}

// What a person ticks for an agent on connectors.flisk.si, and what the agent may then do. Kept to connectors that are live.
const TICKS = [['ship', 'Ship', 'look at deploys'], ['maps', 'Maps', 'find a place'], ['search', 'Web search', 'read a page'], ['fleet', 'Computers', 'list what runs']];
const one = () => `<section id="one"><div class="wrap"><h2>One address for <em>all of Flisk</em></h2>
<p class="lede">Add Flisk Connectors once and sign in. You tick what the agent may use, and nothing is ticked for you.</p>
<div class="duo"><div><h3>It reads at once</h3><ul>${TICKS.map(([icon, name, does]) => `<li><span class="logo"><img src="/icons/${icon}.svg" width="24" height="24" alt="" loading="lazy"></span><b>${name}</b><span>${does}</span></li>`).join('')}</ul></div><span class="arrow" aria-hidden="true">→</span>
<div class="glow"><h3>It asks before it changes something</h3><div class="paper"><p class="cap">Example</p><p class="line"><span>Claude wants to</span></p><p class="big">Deploy my-shop</p><p class="line dim"><span>Ship</span><span>waits 10 minutes</span></p><p class="sum"><span class="cap">Without your yes</span><b>nothing</b></p></div></div></div>
<div class="term"><code><i>$</i> claude mcp add --transport http <b>flisk-connectors</b> https://connectors.flisk.si/mcp</code></div>
<p class="note mid">See your agents, what they did and what waits for you on <a href="https://platform.flisk.si/agents">Flisk Platform</a>.</p>
</div></section>`;

// The periods and the filters of ranker.flisk.si. A control that would change nothing is left out.
const PERIODS = [['day', 'Today'], ['week', 'This week'], ['month', 'This month'], ['year', 'This year']];
const STARS = [['0', 'Stars: any'], ['1000', 'Stars: 1k+'], ['10000', 'Stars: 10k+'], ['50000', 'Stars: 50k+']];
const select = (name, label, options) => `<select name="${name}" aria-label="${label}">${options.map(([v, words]) => `<option value="${esc(v)}">${esc(words)}</option>`).join('')}</select>`;
const flag = (name, words) => `<div class="pills"><label><input type="checkbox" name="${name}" value="1"><span>${words}</span></label></div>`;

function filters(all, stats) {
  const of = all.map((s) => stats[s.id] ?? {});
  const languages = [...new Set(of.map((n) => n.language).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en'));
  const gains = of.some((n) => PERIODS.some(([id]) => n[id]));
  return `${gains ? `<fieldset><legend class="cap">Rising</legend>${pills('period', PERIODS, 'week')}</fieldset>\n` : ''}<fieldset><legend class="cap">Filter</legend>${[
    languages.length > 1 && select('lang', 'Language', [['', 'Language: all'], ...languages.map((l) => [l, l])]),
    of.some((n) => n.stars) && select('stars', 'Minimum stars', STARS),
    of.some((n) => n.verified) && flag('verified', '&#10003; Verified'),
    gains && flag('rising', '&#8599; Rising'),
    '<button class="b" type="reset">Reset</button>',
  ].filter(Boolean).join('')}</fieldset>`;
}

export function page(all, stats = {}) {
  const groups = groupsOf(all);
  const like = similar(all.map((s) => ({ ...s, stars: stats[s.id]?.stars })));
  const numbers = [[all.length, 'servers listed'], [all.filter((s) => s.access === 'open').length, 'need no account'], [all.filter((s) => GROUPS.find((g) => g.title === s.group).by === 'flisk').length, 'made by Flisk']];
  const facts = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'MCP servers', numberOfItems: all.length, itemListElement: all.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `https://mcps.flisk.si/#${s.id}` })) };
  return shell({
    title: TITLE, about: ABOUT(all.length), path: '/',
    facts: `\n<script type="application/ld+json">${JSON.stringify(facts).replace(/</g, '\\u003c')}</script>`,
    scripts: '\n<script type="module" src="/site.js"></script>\n<script src="/readme.js" defer></script>\n<script src="/rising.js" data-kind="agents/mcp" defer></script>\n<script src="/hero.js" data-three="/three.min.js" data-mark="/mark.js" defer></script>',
    body: `${hero(all)}
<section class="alt list"><div class="wrap">
<h2>Find the tool, <em>copy one line</em></h2>
<dl class="strip">${numbers.map(([n, what]) => `<div><dt>${what}</dt><dd>${n}</dd></div>`).join('')}</dl>
<form class="find" role="search" id="board">
<label class="hidden" for="q">Search the servers</label>
<input id="q" type="search" placeholder="Search: website, email, Figma" autocomplete="off">
<fieldset><legend class="cap">Your app</legend>${pills('app', Object.entries(APPS).map(([id, a]) => [id, a.name]))}</fieldset>
<fieldset><legend class="cap">Show</legend>${pills('show', [['all', 'All'], ['free', 'No account'], ...[['flisk', 'By Flisk'], ['official', 'Official'], ['community', 'Community']].filter(([by]) => groups.some((g) => g.by === by))])}</fieldset>
<fieldset><legend class="cap">Rank by</legend>${pills('sort', [['flisk', 'Flisk first'], ['downloads', 'Downloads'], ['stars', 'Stars'], ['gain', 'Rising'], ['commits', 'Active']])}</fieldset>
${filters(all, stats)}
<p id="note" class="note" hidden></p>
<p id="count" class="note" role="status"></p>
</form>
<section id="ranked" hidden><h3 class="hidden">Ranked servers</h3><ol class="cards"></ol></section>
${groups.map((g) => `<section class="group">
<h3>${esc(g.title)} <span>${g.items.length}</span></h3>${g.about ? `\n<p class="note">${esc(g.about)}</p>` : ''}
<ol class="cards">
${g.items.map((s) => card(s, g.by, stats[s.id], like(s))).join('\n')}
</ol>
</section>`).join('\n')}
<p id="none" hidden>No server matches that. <button class="b" type="button" id="clear">Show all</button></p>
</div></section>
${one()}
<section class="alt" id="add"><div class="wrap split"><div>
<h2>Add your server, <em>free</em></h2>
<p class="lede">Fill in one small file on GitHub. There is nothing to install. After we merge it, your server is on this page, and it gets a card like this one for your README.</p>
<p class="acts"><a class="b inv" href="${esc(ADD_URL)}">Add a server</a><a class="b" href="${REPO}/blob/main/CONTRIBUTING.md">What we accept</a></p></div>
<img class="show" src="/card/citable.svg" width="570" height="300" alt="The card of Get My Site Found by AI" loading="lazy">
</div></section>
<section><div class="wrap safe-use">
<h2>Before you use a server</h2>
<p>A badge on a server from outside says how well we know it. ${Object.values(RANKS).map((r) => `<b>${r.name}</b>: ${r.about}.`).join(' ')}</p>
<p>A server can see what your agent sends to it, and its answers can steer the agent. Add only servers you trust, and read what a tool wants to do before you allow it. Read-only means that the server marks all its tools as read-only.</p>
<p>The list is on <a href="${REPO}">GitHub</a>. The same list for a program: <a href="/servers.json">servers.json</a>.</p>
<p>The typeface, Flisk Sans, loads from GitHub (raw.githubusercontent.com), which receives your IP address.</p>
</div></section>
<section class="end"><div class="wrap"><div><h2>Keep the ones <span class="px">you like</span></h2>
<p>Your cabinet turns them into one block for your app. No account.</p>
<p class="acts"><a class="b inv" href="/cabinet/">Open my cabinet</a></p></div>
<span class="badge" aria-hidden="true"><img src="/icon.svg" width="118" height="118" alt=""></span></div></section>`,
  });
}

/** Your cabinet (docs/adr/0003): the servers you keep, and one block that adds them all. It lives in the browser, so it needs its script. */
export function cabinetPage(all) {
  const makerOf = (s) => GROUPS.find((g) => g.title === s.group).by;
  return shell({
    title: 'My cabinet: Flisk MCPs', about: 'Keep the MCP servers you use, and add them all to your app with one block. No account.', path: '/cabinet/',
    scripts: '\n<script type="module" src="/cabinet.js"></script>',
    body: `<section class="cab"><div class="wrap">
<div class="cab-top"><div><h1>My <span class="px">cabinet</span></h1><p class="lede">The servers you keep, and one block that adds them all.</p></div>
<p class="acts"><button class="b" type="button" id="share" hidden>Copy a link to this set</button></p></div>
<noscript><p class="note">The cabinet is kept in your browser, so it needs JavaScript. Every server with its own line is on <a href="/#board">the list</a>.</p></noscript>
<div class="shared" id="shared" hidden><p></p><p class="acts"><button class="b inv" type="button" id="take">Keep these too</button><button class="b" type="button" id="leave">No, thanks</button></p></div>
<div class="cab-cols">
<div><ul class="shelf" id="shelf" aria-label="Servers you keep"></ul><p class="note" id="empty">Nothing here yet. Press <b>Keep</b> on a server below, or start with a set.</p>
<p class="sets" id="sets"></p></div>
<div class="dark" id="kit"><div class="tabs" role="group" aria-label="Your app">${Object.entries(APPS).map(([id, a], i) => `<button type="button" data-app="${id}" aria-pressed="${!i}">${a.name}</button>`).join('')}</div>
<p class="where" id="where"></p><pre tabindex="0"><code id="block"></code></pre>
<p class="acts"><a class="b" id="open" hidden>Open in Flisk Code</a><button class="b" type="button" id="copy">Copy</button><button class="b" type="button" id="save" hidden>Download</button></p>
<ul class="left-out" id="left-out"></ul></div>
</div></div></section>
<section class="alt"><div class="wrap">
<h2>Add <em>more</em></h2>
<div class="find"><label class="hidden" for="q">Search the servers</label><input id="q" type="search" placeholder="Search: website, email, Figma" autocomplete="off"></div>
<ul class="rack" id="rack">${all.map((s) => `<li data-server="${dataOf(s)}" data-search="${searchOf(s, makerOf(s))}" data-name="${esc(s.name)}">${logo(s, 24)}<div><b><a href="/#${s.id}">${esc(s.name)}</a></b><span>${esc(s.text)}</span><span class="cap">${ACCESS[s.access]}</span></div></li>`).join('\n')}</ul>
<p id="none" class="note" hidden>No server matches that.</p>
</div></section>
<section><div class="wrap"><h2>Agents that <em>signed in</em></h2>
<ul class="trio">
<li><h3>Your agents</h3><p>Which agents use Flisk Connectors for you, what each may use, and its last calls.</p><a class="b" href="https://platform.flisk.si/agents">See your agents</a></li>
<li><h3>Waiting for your yes</h3><p>A change that an agent asks for waits 10 minutes. Without your yes it never runs.</p><a class="b" href="https://account.flisk.si/waiting">See what waits</a></li>
<li><h3>Connect one</h3><p>One address for all of Flisk. You sign in and tick what the agent may use.</p><a class="b" href="/#one">See how it works</a></li>
</ul>
<p class="note">Your cabinet stays in this browser. We never see it, and it holds no key.</p>
</div></section>`,
  });
}

const notFound = shell({ title: 'Page not found: Flisk MCPs', about: 'There is no page at this address.', path: '/404', index: false, body: '<section class="hero"><div class="wrap"><h1>No page here</h1><p class="lede">The address may be old or mistyped.</p><p class="acts"><a class="b inv" href="/">See all MCP servers</a></p></div></section>' });

export const llms = (all) => `# Flisk MCPs

> ${ABOUT(all.length)}

An MCP server gives an AI agent tools. "No account" servers answer at once. The whole list as JSON: https://mcps.flisk.si/servers.json

To add several at once, a person can use https://mcps.flisk.si/cabinet/#id,id with ids from that list. It gives one block for their app.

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
  const servers = await shownServers();
  rmSync(here('dist'), { recursive: true, force: true });
  mkdirSync(here('dist/icons'), { recursive: true });
  cpSync(here('docs/site'), here('dist'), { recursive: true });
  cpSync(here('commands.mjs'), here('dist/commands.js'));
  const write = (name, body) => writeFileSync(here(`dist/${name}`), body);
  write('404.html', notFound);
  write('llms.txt', llms(servers));
  write('servers.json', JSON.stringify({ servers }, null, 1));
  write('kits.json', JSON.stringify(kitsData(servers)));
  // The icons have one source, flisk-emoji, so they are fetched for each build and not kept here.
  const names = [...new Set([...servers.flatMap((s) => s.icon ?? []), ...TICKS.map(([icon]) => icon)])];
  const icons = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await get(`${ICONS}small/${n}.svg`)])));
  for (const [n, body] of Object.entries(icons)) write(`icons/${n}.svg`, body);
  write('icon.svg', await get(`${ICONS}flisk-mcp.svg`));
  const font = (await get(FONT)).toString('base64');
  const { servers: stats, date } = readStats();
  const day = date && new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const weeks = await weeksFrom(servers, repoOf);
  write('index.html', page(servers, Object.fromEntries(servers.map((s) => [s.id, { ...stats[s.id], ...weeks[s.id] }]))));
  mkdirSync(here('dist/cabinet'), { recursive: true });
  write('cabinet/index.html', cabinetPage(servers));
  mkdirSync(here('dist/card'), { recursive: true });
  const by = { flisk: 'By Flisk', official: 'Official', community: 'Community' };
  for (const s of servers) write(`card/${s.id}.svg`, cardOf(s, { by: by[GROUPS.find((g) => g.title === s.group).by], icon: icons[s.icon]?.toString(), font, stats: stats[s.id], date: day }));
  console.log(`dist/: ${servers.length} servers, ${names.length} icons`);
}
