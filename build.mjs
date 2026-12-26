// servers.json is the list. README.md is made from it.
//   node build.mjs           writes README.md
//   node build.mjs --check   fails when README.md is not what servers.json gives (every pull request; no network)
//   node build.mjs --live    asks every server if it answers, and the open Flisk ones if their tools are still these (once a month)
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ACCESS, APPS } from './commands.mjs';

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

export function render({ flisk, others }) {
  const all = flisk.flatMap((g) => g.items);
  const easy = all.filter((s) => s.access === 'open' && s.url);
  return `<!-- Made by build.mjs from servers.json. Change servers.json, then run: node build.mjs -->
<div align="center">

<img src="${RAW}flisk-mcp.svg" width="88" height="88" alt="">

# Awesome MCP Servers

**Tools for your AI agent. Paste one line and ask.**

${all.length} servers by [Flisk](https://flisk.si), ${easy.length} of them free without an account. Then ${others.length} official ones worth having.

**[mcps.flisk.si](https://mcps.flisk.si/)**: search the list and copy the line for your app.

${flisk.map((g) => `[${g.title}](#${anchor(g.title)})`).join(' · ')} · [Official servers](#official-servers) · [Other apps](#other-apps)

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

## Official servers

Made and run by the companies themselves, not by Flisk. A server with **Sign in** opens your browser the first time.

| Server | What your agent can use | Access | Add to Claude Code |
| --- | --- | --- | --- |
${others.map((s) => `| **[${s.name}](${s.site})** | ${s.text} | ${ACCESS[s.access]} | \`${addCommand(s)}\` |`).join('\n')}

## Other apps

| App | How |
| --- | --- |
| **Claude** | Settings → Connectors → Add custom connector, then paste the address |
| **Codex** | \`codex mcp add citable --url https://citable.flisk.si/mcp\` |
| **Gemini CLI** | \`gemini mcp add --transport http citable https://citable.flisk.si/mcp\` |
| **Cursor, VS Code** | The links on each card |

## Before you add a server

A server can see what your agent sends to it, and its answers can steer the agent. Add only servers you trust, and read what a tool wants to do before you allow it. **Read-only** here means that the server marks all its tools as read-only.

## Add yours

The list is short on purpose: Flisk's own servers, and official servers that very many people use. [CONTRIBUTING.md](CONTRIBUTING.md) says how to suggest one. For the big list of everything, see [punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers).

[MIT](LICENSE)
`;
}

async function rpc(url, method, params, session) {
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

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const list = JSON.parse(readFileSync(new URL('servers.json', import.meta.url), 'utf8'));
  const readme = new URL('README.md', import.meta.url);
  const mode = process.argv[2];
  if (mode === '--live') {
    const servers = [...list.flisk.flatMap((g) => g.items), ...list.others];
    const bad = (await Promise.all(servers.map(async (s) => [s.name, await problemOf(s)]))).filter(([, why]) => why);
    for (const [name, why] of bad) console.error(`${name}: ${why}`);
    console.log(`${servers.length - bad.length} of ${servers.length} are fine`);
    process.exitCode = bad.length ? 1 : 0;
  } else if (mode === '--check') {
    if (readFileSync(readme, 'utf8') !== render(list)) { console.error('README.md is not made from servers.json. Run: node build.mjs'); process.exitCode = 1; }
  } else writeFileSync(readme, render(list));
}
