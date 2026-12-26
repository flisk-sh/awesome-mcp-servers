import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { APPS } from './commands.mjs';
import { llms, page } from './site.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const list = JSON.parse(read('servers.json'));
const all = [...list.flisk.flatMap((g) => g.items), ...list.others];

test('the page and llms.txt have every server, and the page works without its script', () => {
  const html = page(list);
  for (const s of all) {
    assert.ok(html.includes(`id="${s.id}"`), s.id);
    assert.ok(llms(list).includes(APPS.claude.add(s).copy), s.id);
  }
  assert.equal(html.match(/<div class="add"><code/g).length, all.length);
});

test('text from the list cannot become HTML', () => {
  const html = page({ flisk: [{ title: 'x', items: [{ id: 'x', name: '<b>', icon: 'x', site: 'https://x.test', text: '"><script>', access: 'open', url: 'https://x.test', tools: ['<i>'] }] }], others: [] });
  assert.ok(!html.includes('"><script>') && !html.includes('<b>') && !html.includes('<i>'));
});

test('a link carries the server, and is not offered where it cannot work', () => {
  const s = { id: 'x', url: 'https://x.test/mcp', access: 'open' };
  const config = new URL(APPS.cursor.add(s).link).searchParams.get('config');
  assert.deepEqual(JSON.parse(Buffer.from(config, 'base64').toString()), { url: s.url });
  assert.deepEqual(JSON.parse(new URL(APPS.vscode.add(s).link).searchParams.get('config')), { type: 'http', url: s.url });
  for (const app of ['cursor', 'vscode', 'codex', 'claude-app']) assert.equal(APPS[app].add({ ...s, access: 'key' }), undefined, app);
  for (const app of ['cursor', 'vscode', 'claude-app']) assert.equal(APPS[app].add({ id: 'b', access: 'local', command: ['bun', '$PWD/a.ts'] }), undefined, app);
  assert.equal(APPS.gemini.add({ id: 'b', access: 'local', command: ['npx', 'b'] }).copy, 'gemini mcp add b npx b');
});
