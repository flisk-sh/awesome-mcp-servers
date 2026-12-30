// docs/servers/ is the list. README.md is made from it.
//   node build.mjs                writes README.md (a merge to main does this by itself)
//   node build.mjs --check        fails when a file in docs/servers/ is not right
//   node build.mjs --live [id..]  asks these servers, or all, if they answer, and the open ones if their tools are still the same
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ACCESS, APPS } from './commands.mjs';
import { shownServers } from './gate.mjs';
import { ADD_URL, groupsOf, RANKS, readServers, repoOf } from './list.mjs';
import { weeksFrom } from './ranker.mjs';

const RAW = 'https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/';
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const addCommand = (s) => APPS.claude.add(s).copy;

/** One click: only for a server with an address and without a key to paste. */
export function installLinks(s) {
  if (!s.url || s.access === 'key') return '';
  return `[Add to Cursor](${APPS.cursor.add(s).link}) · [Add to VS Code](${APPS.vscode.add(s).link})`;
}

const card = (s) => `<td width="50%" valign="top">

### <img src="${RAW}${s.icon}.svg" width="28" height="28" align="top" alt=""> [${s.name}](${s.site})

${html(s.text)}

**${ACCESS[s.access]}**${s.readOnly ? ' · read-only' : ''}${s.url ? ` · \`${s.url.replace('https://', '')}\`` : ''}

${s.tools.map((t) => `\`${t}\``).join(' ')}

${installLinks(s)}

</td>`;

const anchor = (t) => t.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
function board(items) {
  const rows = [];
  for (let i = 0; i < items.length; i += 2) rows.push(`<tr>\n${items.slice(i, i + 2).map(card).join('\n')}\n</tr>`);
  return `<table>\n${rows.join('\n')}\n</table>`;
}

// Ranker's badge is a picture that stays up to date, so a new number needs no commit.
const badge = (r) => (r ? `[![Flisk Ranker](https://ranker.flisk.si/badge/${r.slug}.svg?period=weekly&size=small)](https://ranker.flisk.si/p/${r.slug})` : '');

// A list, not a table: GitHub shrinks a picture in a table cell, and the badge came out 42 by 2 pixels.
const row = (s, r) => [`- **[${s.name}](${s.site})**${s.rank ? ` · ${RANKS[s.rank].name}` : ''} · ${ACCESS[s.access]}`, html(s.text).replace(/\|/g, '&#124;'), badge(r), `\`${addCommand(s)}\``].filter(Boolean).join('<br>\n  ');

export function render(servers, ranked = {}) {
  const groups = groupsOf(servers);
  const flisk = groups.filter((g) => g.by === 'flisk');
  const rest = groups.filter((g) => g.by !== 'flisk');
  const all = flisk.flatMap((g) => g.items);
  const easy = all.filter((s) => s.access === 'open' && s.url);
  return `<!-- Made by build.mjs from docs/servers/. Do not change it here: see CONTRIBUTING.md -->
<div align="center">

<img src="${RAW}flisk-mcp.svg" width="88" height="88" alt="">

# Awesome MCP Servers

**Tools for your AI agent. Paste one line and ask.**

${all.length} servers by [Flisk](https://flisk.si), ${easy.length} of them free without an account. Then ${rest.map((g) => `${g.items.length} ${g.by}`).join(' and ')} ones.

**[mcps.flisk.si](https://mcps.flisk.si/)**: search the list and copy the line for your app · **[Add a server](${ADD_URL})**

${groups.map((g) => `[${g.title}](#${anchor(g.title)})`).join(' · ')} · [Other apps](#other-apps)

</div>

---

## Start here

Paste this in a terminal, then ask Claude Code: *"Can AI search find example.com?"*

\`\`\`sh
${addCommand(all.find((s) => s.id === 'citable'))}
\`\`\`

An MCP server gives an AI agent new tools. The agent chooses when to use them, and you can remove a server at any time with \`claude mcp remove citable\`.

<details>
<summary><b>Add all ${easy.length} free Flisk servers at once</b></summary>

More tools use more of the agent's memory, so add only what you need.

\`\`\`sh
${easy.map(addCommand).join('\n')}
\`\`\`

</details>

${flisk.map((g) => `## ${g.title}\n\n${board(g.items)}\n\n**Claude Code:** copy the line you need.\n\n\`\`\`sh\n${g.items.map(addCommand).join('\n')}\n\`\`\``).join('\n\n')}

${rest.map((g) => `## ${g.title}

${g.about}

${g.items.map((s) => row(s, ranked[s.id])).join('\n')}`).join('\n\n')}

## Other apps

| App | How |
| --- | --- |
| **Claude** | Settings → Connectors → Add custom connector, then paste the address |
| **Codex** | \`codex mcp add citable --url https://citable.flisk.si/mcp\` |
| **Gemini CLI** | \`gemini mcp add --transport http citable https://citable.flisk.si/mcp\` |
| **Cursor, VS Code** | The links on each card |

## Before you use a server

A badge next to a server from outside says how well we know it. ${Object.values(RANKS).map((r) => `**${r.name}**: ${r.about}.`).join(' ')}

A server can see what your agent sends to it, and its answers can steer the agent. Add only servers you trust, and read what a tool wants to do before you allow it. **Read-only** here means that the server marks all its tools as read-only.

## Add a server

One small file, in your browser, and nothing to install: **[add a server](${ADD_URL})**. After it is merged, the server is here and on [mcps.flisk.si](https://mcps.flisk.si/). [CONTRIBUTING.md](CONTRIBUTING.md) explains each field and what we accept. Your server also gets a card for your own README:

[![Get My Site Found by AI MCP server](https://mcps.flisk.si/card/citable.svg)](https://mcps.flisk.si/#citable)

[MIT](LICENSE)
`;
}

export async function rpc(url, method, params, session) {
  const res = await fetch(url, {
    method: 'POST', signal: AbortSignal.timeout(20_000),
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'user-agent': 'flisk-awesome-mcp-servers/1.0', ...(session && { 'mcp-session-id': session }) },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const text = await res.text();
  if (!res.ok) return { status: res.status };
  const line = text.trim().startsWith('{') ? text : text.split('\n').filter((l) => l.startsWith('data:')).pop()?.slice(5) ?? '{}';
  return { status: res.status, body: JSON.parse(line), session: res.headers.get('mcp-session-id') };
}

/** What is wrong with a server now, or undefined. A server behind a sign-in answers 401: it is there. */
export async function problemOf(s, ask = rpc) {
  if (!s.url) return undefined;
  try {
    const hello = await ask(s.url, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'awesome-mcp-servers', version: '1' } });
    if (s.access !== 'open') return hello.status === 401 || hello.status === 200 ? undefined : `answered ${hello.status}`;
    if (hello.status !== 200) return `answered ${hello.status}`;
    if (!s.tools) return undefined;
    const now = (await ask(s.url, 'tools/list', {}, hello.session)).body?.result?.tools?.map((t) => t.name) ?? [];
    return now.join() === s.tools.join() ? undefined : `its tools are now: ${now.join(', ')}`;
  } catch (e) {
    return e.message;
  }
}

// A file or a server decides what is in these words, so a line break in them must not look like a line of ours.
const say = (words) => console.error(words.replace(/[\r\n]+/g, ' '));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [mode, ...ids] = process.argv.slice(2);
  try {
    const servers = readServers();
    if (mode === '--live') {
      const asked = ids.length ? servers.filter((s) => ids.includes(s.id)) : servers;
      const bad = (await Promise.all(asked.map(async (s) => [s.name, await problemOf(s)]))).filter(([, why]) => why);
      for (const [name, why] of bad) say(`${name}: ${why}`);
      console.log(`${asked.length - bad.length} of ${asked.length} are fine`);
      process.exitCode = bad.length ? 1 : 0;
    } else if (mode === '--check') console.log(`${servers.length} servers are written correctly`);
    else {
      const shown = await shownServers();
      writeFileSync(new URL('README.md', import.meta.url), render(shown, await weeksFrom(shown, repoOf)));
    }
  } catch (e) {
    for (const line of e.message.split('\n')) say(line);
    process.exitCode = 1;
  }
}
