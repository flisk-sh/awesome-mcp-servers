import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { forgetRules } from './ethics.mjs';
import { allowed, COPY, shownServers } from './gate.mjs';
import { readServers } from './list.mjs';

const server = { id: 'a', site: 'https://github.com/Someone/tool', url: 'https://mcp.tool.example/mcp' };
const blocked = (change) => ({ ...COPY, blocked: { ...COPY.blocked, ...change } });

test('a blocked account, project, site or address leaves the list', () => {
  assert.deepEqual(allowed([server]), [server]);
  for (const change of [{ github: ['someone'] }, { github: ['someone/tool'] }, { domains: ['tool.example'] }]) assert.deepEqual(allowed([server], blocked(change)), []);
  assert.deepEqual(allowed([{ ...server, site: 'https://tool.example', url: undefined, repo: 'Someone/tool' }], blocked({ github: ['someone'] })), []);
});

test('a blocked account is found in every form of its GitHub address', () => {
  for (const site of ['https://github.com/%53omeone/tool', 'https://github.com/orgs/someone/repositories', 'https://api.github.com/repos/someone/tool', 'https://codeload.github.com/someone/tool/zip/main'])
    assert.deepEqual(allowed([{ ...server, site }], blocked({ github: ['someone'] })), [], site);
});

test('an archive or file-service copy of a blocked account is blocked', () => {
  for (const site of ['https://web.archive.org/web/2024/https://github.com/someone/tool', 'https://cdn.jsdelivr.net/gh/someone/tool@1/a.js', 'https://archive.ph/newest/https://github.com/someone/tool',
    'https://r.jina.ai/https://github.com/someone/tool', 'https://raw.githack.com/someone/tool/main/a.html', 'https://github-com.translate.goog/someone/tool'])
    assert.deepEqual(allowed([{ ...server, site }], blocked({ github: ['someone'] })), [], site);
});

test('README.md and the website follow the live list, and the copy when it cannot be read', async () => {
  const all = readServers();
  const other = all.find((s) => s.group === 'Official servers');
  forgetRules();
  const left = await shownServers(async () => Response.json(blocked({ domains: [new URL(other.url ?? other.site).hostname] })));
  assert.ok(left.length < all.length && !left.some((s) => s.id === other.id));
  forgetRules();
  assert.deepEqual(await shownServers(async () => { throw new Error('down'); }), all);
});

test('ethics.mjs is an unedited GEL copy: its text matches the hash on the marker line', () => {
  const [marker, ...rest] = readFileSync(new URL('./ethics.mjs', import.meta.url), 'utf8').split('\n');
  let h = 0x811c9dc5;
  for (const c of rest.join('\n')) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  assert.equal(marker, `// gel:shared ethics/ethics.js ${h.toString(16).padStart(8, '0')}`);
});
