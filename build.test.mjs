import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addCommand, installLinks, problemOf, render } from './build.mjs';
import { ADD_URL, problemsOf, readServers } from './list.mjs';

const servers = readServers();
const good = { name: 'My Server', text: 'Does one thing.', site: 'https://github.com/me/my-server', group: 'Community servers', access: 'open', url: 'https://my-server.example.com/mcp' };

test('the example behind "Add a server" is right as it is', () => {
  const q = new URL(ADD_URL).searchParams;
  assert.equal(q.get('filename'), 'docs/servers/my-server.json');
  assert.deepEqual(problemsOf('my-server', JSON.parse(q.get('value'))), []);
});

test('a mistake in a file is named', () => {
  const says = (change, words, id = 'my-server') => assert.match(problemsOf(id, { ...good, ...change }).join('\n'), words);
  assert.deepEqual(problemsOf('my-server', good), []);
  says({}, /name of the file/, 'My Server');
  says({ group: 'Mine' }, /"group": one of Build and run/);
  says({ access: 'free' }, /"access": one of open/);
  says({ access: 'toString' }, /"access": one of open/);
  says({ colour: 'red' }, /"colour" is not a field/);
  says({ command: ['npx', 'x'] }, /not both/);
  says({ url: undefined }, /not both/);
  says({ text: 'No full stop' }, /"text"/);
  says({ icon: 'citable' }, /"icon": only for a Flisk server/);
});

test('nothing from a file can start a second command in a terminal', () => {
  for (const url of ['https://x.example.com/mcp;rm', 'https://x.example.com/$(id)', 'https://x.example.com/`id`', 'https://x.example.com/a b', 'http://x.example.com/', 'https://x.example.com/\nid']) assert.notDeepEqual(problemsOf('x', { ...good, url }), [], url);
  for (const command of [['npx', 'a; id'], ['npx', '$(id)'], ['npx', '`id`'], ['npx', 'a&&b'], ['npx', '$HOME/x'], ['npx', 'a|b'], ['npx', 'a\nid'], ['sh', '-c'], ['curl', 'x']]) assert.notDeepEqual(problemsOf('x', { ...good, url: undefined, access: 'local', command }), [], command.join(' '));
});

test('Flisk comes first, and every server is in the README', () => {
  const text = render(servers);
  assert.ok(text.indexOf('## Build and run') < text.indexOf('## Official servers'));
  for (const s of servers) assert.ok(text.includes(addCommand(s)), s.id);
});

test('a community server appears by its file alone', () => {
  const withoutCommunity = servers.filter((s) => s.group !== 'Community servers');
  assert.ok(!render(withoutCommunity).includes('## Community servers'));
  const text = render([...withoutCommunity, { id: 'my-server', ...good, text: 'A | B <img>.' }]);
  assert.ok(text.includes('## Community servers') && text.includes('A &#124; B &lt;img>.'));
});

test('a key is a placeholder in the command, and there is no one-click link for it', () => {
  const s = { id: 'x', url: 'https://x.test/mcp', access: 'key' };
  assert.equal(addCommand(s), 'claude mcp add --transport http x https://x.test/mcp --header "Authorization: Bearer YOUR_KEY"');
  assert.equal(installLinks(s), '');
});

test('a local server gets its command, with a variable in quotes', () => {
  assert.equal(addCommand({ id: 'b', command: ['bun', '$PWD/a.ts'] }), 'claude mcp add b -- bun "$PWD/a.ts"');
});

test('the live check sees a dead server and changed tools, and accepts a sign-in', async () => {
  const open = { url: 'https://x.test', access: 'open', tools: ['a'] };
  const server = (names) => async (_, method) => ({ status: 200, body: { result: { tools: method === 'tools/list' ? names.map((name) => ({ name })) : [] } } });
  assert.equal(await problemOf(open, server(['a'])), undefined);
  assert.match(await problemOf(open, server(['a', 'b'])), /now: a, b/);
  assert.equal(await problemOf(open, async () => ({ status: 503 })), 'answered 503');
  assert.equal(await problemOf({ ...open, access: 'sign-in' }, async () => ({ status: 401 })), undefined);
  assert.equal(await problemOf({ ...open, access: 'sign-in' }, async () => ({ status: 404 })), 'answered 404');
});
