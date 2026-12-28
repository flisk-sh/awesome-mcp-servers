// How to add a server to each app. Used by build.mjs and site.mjs, and by the page itself in the browser.
const quoted = (s) => s.command.map((c) => (c.includes('$') ? `"${c}"` : c)).join(' ');
const KEY = '"Authorization: Bearer YOUR_KEY"';
const base64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
// A link cannot carry a key, and an app does not know the folder that $PWD means in a terminal.
const canLink = (s) => s.access !== 'key' && !s.command?.some((c) => c.includes('$'));
const local = (s) => ({ command: s.command[0], args: s.command.slice(1) });

/** Each gives { copy } or { link }, or undefined when the app cannot add this server that way. */
export const APPS = {
  claude: { name: 'Claude Code', add: (s) => ({ copy: `claude mcp add ${s.url ? `--transport http ${s.id} ${s.url}${s.access === 'key' ? ` --header ${KEY}` : ''}` : `${s.id} -- ${quoted(s)}`}` }) },
  'claude-app': { name: 'Claude', note: 'In Claude, open Settings, Connectors, Add custom connector. Then paste the address.', add: (s) => (s.url && s.access !== 'key' ? { copy: s.url } : undefined) },
  cursor: { name: 'Cursor', add: (s) => (canLink(s) ? { link: `https://cursor.com/en/install-mcp?name=${s.id}&config=${encodeURIComponent(base64(JSON.stringify(s.url ? { url: s.url } : local(s))))}` } : undefined) },
  vscode: { name: 'VS Code', add: (s) => (canLink(s) ? { link: `https://insiders.vscode.dev/redirect/mcp/install?name=${s.id}&config=${encodeURIComponent(JSON.stringify(s.url ? { type: 'http', url: s.url } : local(s)))}` } : undefined) },
  codex: { name: 'Codex', add: (s) => (s.access === 'key' ? undefined : { copy: `codex mcp add ${s.id} ${s.url ? `--url ${s.url}` : `-- ${quoted(s)}`}` }) },
  gemini: { name: 'Gemini CLI', add: (s) => ({ copy: s.url ? `gemini mcp add --transport http ${s.id} ${s.url}${s.access === 'key' ? ` --header ${KEY}` : ''}` : `gemini mcp add ${s.id} ${quoted(s)}` }) },
  // Flisk Code reads the address and the rest from servers.json, so its link carries ids only (its ADR-188). It starts no programs.
  'flisk-code': { name: 'Flisk Code', note: 'It opens the Flisk Code app on your Mac. The server is off there until you say yes.', add: (s) => (s.url ? { link: inFliskCode([s]) } : undefined) },
};
const inFliskCode = (list) => `flisk-code://cabinet?add=${list.map((s) => s.id).join(',')}`;
export const ACCESS = { open: 'No account', 'sign-in': 'Sign in', key: 'Needs a key', local: 'Runs on your computer' };

// ---- several servers at once: one block for an app (docs/adr/0003)
const header = (s) => (s.access === 'key' ? { headers: { Authorization: 'Bearer YOUR_KEY' } } : {});
const inFile = (typed) => (s) => (s.url ? { ...(typed ? { type: 'http' } : {}), url: s.url, ...header(s) } : { ...(typed ? { type: 'stdio' } : {}), ...local(s) });
const lines = (id) => (list) => list.map((s) => APPS[id].add(s).copy).join('\n');
const jsonOf = (key, one) => (list) => JSON.stringify({ [key]: Object.fromEntries(list.map((s) => [s.id, one(s)])) }, null, 2);
// "$PWD" is the folder of that server's own clone. A block for all of them is pasted somewhere else, so it leaves such a server out.
const canFile = (s) => !s.command?.some((c) => c.includes('$'));

/** The same kits as data, so that another Flisk site (Platform) can show them without a copy of these rules: a block is the lines of the
 *  chosen servers, one per line, or for an app with `key` the JSON { [key]: { id: entry } }. A server without an app's entry is left out. */
export const kitsData = (servers) => ({
  apps: Object.entries(KITS).filter(([, k]) => k.text).map(([id, k]) => ({ id, name: APPS[id].name, where: k.where, ...(k.file ? { file: k.file, key: id === 'cursor' ? 'mcpServers' : 'servers' } : {}) })),
  servers: servers.map((s) => ({ id: s.id, name: s.name, text: s.text, icon: s.icon, access: s.access,
    add: Object.fromEntries(Object.entries(KITS).filter(([, k]) => k.text && k.can(s)).map(([id, k]) => [id, k.file ? inFile(id === 'vscode')(s) : APPS[id].add(s).copy])) })),
});
/** where: what to do with the block. file: the name for a download. can: which servers fit in it. link: an app that takes them all from one link. */
const KITS = {
  claude: { where: 'Paste this in a terminal.', can: canFile, text: lines('claude') },
  'claude-app': { where: 'In Claude, open Settings, Connectors, Add custom connector. Paste one address at a time.', can: (s) => Boolean(APPS['claude-app'].add(s)), text: lines('claude-app') },
  cursor: { where: 'Save this as .cursor/mcp.json in your project. If you have that file, add the servers to it.', file: 'mcp.json', can: canFile, text: jsonOf('mcpServers', inFile(false)) },
  vscode: { where: 'Save this as .vscode/mcp.json in your project. If you have that file, add the servers to it.', file: 'mcp.json', can: canFile, text: jsonOf('servers', inFile(true)) },
  codex: { where: 'Paste this in a terminal.', can: (s) => canFile(s) && Boolean(APPS.codex.add(s)), text: lines('codex') },
  gemini: { where: 'Paste this in a terminal.', can: canFile, text: lines('gemini') },
  'flisk-code': { where: 'This opens the Flisk Code app on your Mac. They are off there until you say yes to each one.', can: (s) => Boolean(s.url), link: inFliskCode },
};
export function kitOf(app, servers) {
  const kit = KITS[app];
  const fits = servers.filter(kit.can);
  return { where: kit.where, file: kit.file, text: fits.length && kit.text ? kit.text(fits) : '', link: fits.length && kit.link ? kit.link(fits) : '', fits, leftOut: servers.filter((s) => !kit.can(s)), needsKey: kit.link ? [] : fits.filter((s) => s.access === 'key') };
}
