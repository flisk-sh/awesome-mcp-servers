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
};
export const ACCESS = { open: 'No account', 'sign-in': 'Sign in', key: 'Needs a key', local: 'Runs on your computer' };
