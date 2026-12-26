// The list: one file for each server in docs/servers/ (docs/adr/0001). The name of the file is the id of the server.
import { readdirSync, readFileSync } from 'node:fs';
import { ACCESS } from './commands.mjs';

/** In the order of the page. A group without servers is not shown. */
export const GROUPS = [
  { title: 'Build and run', by: 'flisk' },
  { title: 'Publish and get found', by: 'flisk' },
  { title: 'Check your code', by: 'flisk' },
  { title: 'Look things up', by: 'flisk' },
  { title: 'More', by: 'flisk' },
  { title: 'Official servers', by: 'official', about: 'Made and run by the companies themselves, not by Flisk. A server with "Sign in" opens your browser the first time.' },
  { title: 'Community servers', by: 'community', about: 'Made by people outside Flisk. We looked at each one when it was added, and we do not run them.' },
];
const FIELDS = ['name', 'text', 'ask', 'site', 'repo', 'npm', 'group', 'access', 'url', 'command', 'tools', 'readOnly', 'icon'];
const PROGRAMS = ['npx', 'uvx', 'bun', 'bunx', 'docker', 'flisk'];
// People paste these into a terminal, so only characters that mean nothing to a shell. "$PWD/" is the one exception.
const ADDRESS = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/[\w./~-]*)?$/i;
const WORD = /^(?:\$PWD\/)?[\w@./:=+-]+$/;
const isText = (v, max) => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= max;

/** What is wrong with a server, in words that say what to change. */
export function problemsOf(id, s) {
  const bad = [];
  const need = (ok, words) => { if (!ok) bad.push(words); };
  need(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id), 'the name of the file: small letters, digits and hyphens, such as my-server.json');
  for (const key of Object.keys(s)) need(FIELDS.includes(key), `"${key}" is not a field. The fields are ${FIELDS.join(', ')}`);
  need(isText(s.name, 40), '"name": up to 40 characters');
  need(isText(s.text, 130) && /[.?!]$/.test(s.text), '"text": one or two short sentences, up to 130 characters, with a full stop at the end');
  need(ADDRESS.test(s.site ?? ''), '"site": the https address of its documentation or code');
  if (s.repo !== undefined) need(/^[\w.-]+\/[\w.-]+$/.test(s.repo), '"repo": owner/name on GitHub. Leave it out when "site" is that repository');
  if (s.npm !== undefined) need(/^(?:@[a-z0-9~-][\w.~-]*\/)?[a-z0-9~-][\w.~-]*$/.test(s.npm), '"npm": the name of its package on npm');
  need(GROUPS.some((g) => g.title === s.group), `"group": one of ${GROUPS.map((g) => g.title).join(', ')}`);
  need(Object.hasOwn(ACCESS, s.access ?? ''), `"access": one of ${Object.keys(ACCESS).join(', ')}`);
  need((s.url === undefined) !== (s.command === undefined), 'give "url" for a server on the internet, or "command" for one that runs on your computer, and not both');
  if (s.url !== undefined) need(ADDRESS.test(s.url), '"url": an https address without spaces, quotes or a query');
  if (s.command !== undefined) {
    need(Array.isArray(s.command) && s.command.length > 1 && s.command.every((w) => typeof w === 'string' && WORD.test(w)), '"command": a list of words, such as ["npx", "-y", "my-server"]');
    need(PROGRAMS.includes(s.command?.[0]), `"command" starts with one of ${PROGRAMS.join(', ')}`);
    need(s.access === 'local', '"access" is "local" for a server with a command');
  } else need(s.access !== 'local', '"access" is "local" only for a server with a command');
  if (s.tools !== undefined) need(Array.isArray(s.tools) && s.tools.length > 0 && s.tools.every((t) => /^[\w.-]{1,64}$/.test(t)), '"tools": the names of its tools, or leave it out');
  if (s.ask !== undefined) need(isText(s.ask, 40), '"ask": something a person would say to the agent, up to 40 characters');
  if (s.readOnly !== undefined) need(s.readOnly === true, '"readOnly": true, or leave it out');
  if (s.icon !== undefined) need(/^[a-z0-9-]+$/.test(s.icon) && GROUPS.some((g) => g.title === s.group && g.by === 'flisk'), '"icon": only for a Flisk server. Others get their first letter');
  return bad;
}

/** Every server, with its id and in the order of its name. Throws with everything that is wrong. */
export function readServers(folder = new URL('docs/servers/', import.meta.url)) {
  const bad = [];
  const servers = readdirSync(folder).sort((a, b) => a.localeCompare(b, 'en')).map((file) => {
    const id = file.replace(/\.json$/, '');
    try {
      const s = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
      bad.push(...(file.endsWith('.json') ? problemsOf(id, s) : ['the file has to end with .json']).map((p) => `docs/servers/${file}: ${p}`));
      return { id, ...s };
    } catch (e) {
      bad.push(`docs/servers/${file}: this is not JSON (${e.message})`);
      return { id };
    }
  });
  for (const key of ['name', 'url']) {
    const seen = new Map();
    for (const s of servers) {
      if (!s[key]) continue;
      if (seen.has(s[key])) bad.push(`docs/servers/${s.id}.json: "${key}" is the same as in ${seen.get(s[key])}.json`);
      seen.set(s[key], s.id);
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return servers.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

/** The repository of a server on GitHub, or undefined. */
export const repoOf = (s) => s.repo ?? /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/?$/.exec(s.site)?.[1];

export const groupsOf = (servers) => GROUPS.map((g) => ({ ...g, items: servers.filter((s) => s.group === g.title) })).filter((g) => g.items.length);

const EXAMPLE = { name: 'My Server', text: 'What a person can do with it, in one short sentence.', ask: 'Something to ask your agent', site: 'https://github.com/me/my-server', group: 'Community servers', access: 'open', url: 'https://my-server.example.com/mcp' };
/** GitHub's page for a new file, with an example in it. GitHub makes the copy of the repository and the pull request. */
export const ADD_URL = `https://github.com/flisk-sh/awesome-mcp-servers/new/main?filename=${encodeURIComponent('docs/servers/my-server.json')}&value=${encodeURIComponent(`${JSON.stringify(EXAMPLE, null, 2)}\n`)}`;
