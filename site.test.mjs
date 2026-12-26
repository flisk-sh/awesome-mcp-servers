import assert from 'node:assert/strict';
import { test } from 'node:test';
import { APPS } from './commands.mjs';
import { readServers } from './list.mjs';
import { llms, page } from './site.mjs';

const all = readServers();

test('the page and llms.txt have every server, and the page works without its script', () => {
  const html = page(all);
  for (const s of all) {
    assert.ok(html.includes(`id="${s.id}"`), s.id);
    assert.ok(llms(all).includes(APPS.claude.add(s).copy), s.id);
  }
  assert.equal(html.match(/<div class="add"><code/g).length, all.length);
});

test('text from the list cannot become HTML', () => {
  const html = page([{ id: 'x', name: '<b>', icon: 'x', group: 'More', site: 'https://x.test', text: '"><script>', access: 'open', url: 'https://x.test', tools: ['<i>'] }]);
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
