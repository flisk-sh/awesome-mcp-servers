// Makes the website mcps.flisk.si in dist/ from docs/servers/: bun site.mjs
// Static files only. Cloudflare serves them without a Worker, so a visit costs no Worker request.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ACCESS, APPS } from './commands.mjs';
import { ADD_URL, groupsOf, readServers } from './list.mjs';

const ICONS = 'https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/';
const REPO = 'https://github.com/flisk-sh/awesome-mcp-servers';
const TITLE = 'MCP servers for your AI agent: Flisk MCPs';
const ABOUT = (n) => `${n} MCP servers for Claude, Cursor, VS Code, Codex and Gemini CLI. Choose one, copy one line, and ask. Most need no account.`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function card(s, maker) {
  const data = { id: s.id, url: s.url, access: s.access, command: s.command };
  const picture = s.icon ? `<img src="/icons/${s.icon}.svg" width="40" height="40" alt="" loading="lazy">` : `<span class="letter" aria-hidden="true">${esc(s.name[0])}</span>`;
  const search = [s.name, s.text, s.id, maker, ...(s.tools ?? [])].join(' ').toLowerCase();
  return `<li class="card" id="${s.id}" data-server="${esc(JSON.stringify(data))}" data-maker="${maker}" data-access="${s.access}" data-search="${esc(search)}">
<div class="top">${picture}<h3><a href="${s.site}">${esc(s.name)}</a></h3></div>
<p>${esc(s.text)}</p>
<p class="facts"><span>${ACCESS[s.access]}</span>${s.readOnly ? '<span>Read-only</span>' : ''}</p>
${s.tools ? `<details><summary>${s.tools.length} ${s.tools.length === 1 ? 'tool' : 'tools'}</summary><p class="tools">${s.tools.map((t) => `<code>${esc(t)}</code>`).join(' ')}</p></details>` : ''}
<div class="add"><code tabindex="0">${esc(APPS.claude.add(s).copy)}</code></div>
</li>`;
}

export function page(all) {
  const groups = groupsOf(all);
  const facts = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'MCP servers', numberOfItems: all.length, itemListElement: all.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `https://mcps.flisk.si/#${s.id}` })) };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE}</title>
<meta name="description" content="${ABOUT(all.length)}">
<link rel="canonical" href="https://mcps.flisk.si/">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f4faf6">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#090a0b">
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
<h1>Give your AI agent new tools</h1>
<p>${all.length} MCP servers. Choose one, copy one line, and ask.</p>
</header>
<form class="find" role="search">
<label class="hidden" for="q">Search the servers</label>
<input id="q" type="search" placeholder="Search: website, email, Figma" autocomplete="off">
<fieldset><legend>Your app</legend><div class="pills">${Object.entries(APPS).map(([id, a], i) => `<label><input type="radio" name="app" value="${id}"${i ? '' : ' checked'}><span>${a.name}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>Show</legend><div class="pills">${[['all', 'All'], ['free', 'No account'], ...[['flisk', 'By Flisk'], ['official', 'Official'], ['community', 'Community']].filter(([by]) => groups.some((g) => g.by === by))].map(([id, name], i) => `<label><input type="radio" name="show" value="${id}"${i ? '' : ' checked'}><span>${name}</span></label>`).join('')}</div></fieldset>
<p id="note" class="note" hidden></p>
<p id="count" class="note" role="status"></p>
</form>
${groups.map((g) => `<section>
<h2>${esc(g.title)}</h2>${g.about ? `\n<p class="note">${esc(g.about)}</p>` : ''}
<ul class="cards">
${g.items.map((s) => card(s, g.by)).join('\n')}
</ul>
</section>`).join('\n')}
<p id="none" hidden>No server matches that. <button type="button" id="clear">Show all</button></p>
<section class="more" id="add">
<h2>Add your server</h2>
<p>Fill in one small file on GitHub. There is nothing to install. After we merge it, your server is on this page and in the list on GitHub.</p>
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

async function icon(path) {
  const res = await fetch(ICONS + path, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${path}: GitHub answered ${res.status}`);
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
  write('index.html', page(servers));
  write('404.html', notFound);
  write('llms.txt', llms(servers));
  write('servers.json', JSON.stringify({ servers }, null, 1));
  // The icons have one source, flisk-emoji, so they are fetched for each build and not kept here.
  const names = [...new Set(servers.flatMap((s) => s.icon ?? []))];
  await Promise.all([icon('flisk-mcp.svg').then((b) => write('icon.svg', b)), ...names.map(async (n) => write(`icons/${n}.svg`, await icon(`small/${n}.svg`)))]);
  console.log(`dist/: ${servers.length} servers, ${names.length} icons`);
}
