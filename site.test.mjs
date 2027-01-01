import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cardMarkdown, cardOf, linesOf, numbersOf, short, weeksOf, widthOf } from './card.mjs';
import { APPS, kitOf, kitsData } from './commands.mjs';
import { render } from './build.mjs';
import { readServers, repoOf } from './list.mjs';
import { loadCatalog, readCatalog, weeksFrom } from './ranker.mjs';
import { similar } from './similar.mjs';
import { ASKS, cabinetPage, llms, page } from './site.mjs';
import { lengthFrom, securityFrom } from './stats.mjs';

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
  const html = page([{ id: 'x', name: '<b x>', icon: 'x', group: 'More', site: 'https://x.test', text: '"><script>', access: 'open', url: 'https://x.test', tools: ['<i x>'] }]);
  assert.ok(!html.includes('"><script>') && !html.includes('<b x>') && !html.includes('<i x>'));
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

test('every card holds its text, and nothing in it loads from elsewhere', () => {
  const big = { downloads: 888_888_888, stars: 888_888, ms: 8888, contributors: 88, commits: 88_888, licence: 'BSD-3-Clause', security: 10, weeks: Array(26).fill(88) };
  for (const s of [...all, { ...all[0], id: 'long', icon: undefined, name: 'W'.repeat(40), text: `${'word '.repeat(25)}end.` }]) {
    for (const stats of [undefined, big, { ms: 8888, contributors: 88, commits: 88_888 }]) {
      const svg = cardOf(s, { by: 'By Flisk', font: '', stats, date: '30 September' });
      const texts = [...svg.matchAll(/<text x="(\d+)" y="(\d+)" font-size="(\d+)"([^>]*)>([^<]*)</g)].filter(([, , , , rest]) => !rest.includes('text-anchor'));
      for (const [, x, y, size, , words] of texts) {
        const end = Number(x) + widthOf(words.replace(/&\w+;/g, '&'), Number(size));
        const isNumber = stats && (y === '258' || y === '290') && x !== '486';
        assert.ok(end <= (isNumber ? Number(x) + 146 : 722), `${s.id}: ${words}`);
        assert.ok(Number(y) <= 290 || y === '364', `${s.id}: ${words}`);
      }
      assert.ok(!/(?:href|src)=|url\((?!data:|#)/.test(svg), s.id);
    }
  }
});

test('a card shows the three numbers that say most, and leaves out small ones', () => {
  const s = { access: 'open', tools: ['a'] };
  assert.deepEqual(numbersOf(s, { downloads: 50_079_425, stars: 41_490, ms: 44, contributors: 69 }), [['50.1M', 'npm / month'], ['41.5k', 'stars'], ['44 ms', 'to answer']]);
  assert.deepEqual(numbersOf(s, { downloads: 150, stars: 1, contributors: 1, commits: 3 }), [['1', 'tool']]);
  assert.deepEqual(numbersOf({ access: 'sign-in' }), []);
  assert.deepEqual([999, 1000, 31_578, 99_960, 999_600].map(short), ['999', '1k', '31.6k', '100k', '1M']);
});

test('the chart begins where the project began', () => {
  assert.deepEqual(weeksOf([0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8]), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(weeksOf([...Array(24).fill(0), 1, 2]).length, 8);
  assert.equal(weeksOf([0, 0]), undefined);
  assert.equal(weeksOf(), undefined);
});

test('the security score is shown as it is, and is left out when a check could not run', () => {
  const checks = [{ name: 'Vulnerabilities', score: 10 }, { name: 'Pinned-Dependencies', score: -1 }];
  assert.equal(securityFrom(JSON.stringify({ score: 8.4, checks })), 8.4);
  assert.equal(securityFrom(JSON.stringify({ score: -1, checks })), undefined);
  assert.equal(securityFrom(JSON.stringify({ score: 9, checks: [{ name: 'Vulnerabilities', score: -1 }] })), undefined);
  assert.ok(cardOf(all[0], { by: 'By Flisk', font: '', stats: { security: 3 }, date: '1 May' }).includes('Security 3.0 / 10'));
  assert.ok(!cardOf(all[0], { by: 'By Flisk', font: '', stats: {} }).includes('Security'));
});

test('the length of a list comes from the link to its last page', () => {
  assert.equal(lengthFrom('<https://api.github.com/x?per_page=1&page=2>; rel="next", <https://api.github.com/x?per_page=1&page=1782>; rel="last"', [1]), 1782);
  assert.equal(lengthFrom(null, [1]), 1);
});

test('a card cannot carry HTML, and its Markdown points to the server', () => {
  const s = { ...all[0], id: 'x', name: 'A <b> [c]', text: '<script>x</script>.' };
  const svg = cardOf(s, { by: 'Community', font: '' });
  assert.ok(!svg.includes('<b>') && !svg.includes('<script'));
  assert.equal(cardMarkdown(s), '[![A <b> c MCP server](https://mcps.flisk.si/card/x.svg)](https://mcps.flisk.si/#x)');
  assert.deepEqual(linesOf('one two', 100, 200), ['one', 'two']);
});

test('a row shows its numbers and carries what the page ranks by', () => {
  const s = { id: 'x', name: 'X', group: 'More', site: 'https://x.test', text: 'Does one thing.', access: 'open', url: 'https://x.test/mcp' };
  const html = page([s], { x: { downloads: 31_578, stars: 60, weeks: [0, 2, 3], security: 8.6 } });
  assert.ok(html.includes('data-downloads="31578" data-stars="60" data-week="0" data-commits="5"'));
  assert.ok(html.includes('<strong>31.6k</strong> <small>npm a month</small>'));
  assert.ok(html.includes('★ 60') && html.includes('Security 8.6') && html.includes('<svg class="spark"'));
  assert.ok(page([s]).includes('data-downloads="0" data-stars="0" data-week="0" data-commits="0"'));
});

test('the stars of the week come from Flisk Ranker, and the site is made without them too', async () => {
  const s = { id: 'x', name: 'X', group: 'More', site: 'https://github.com/Me/x', text: 'Does one thing.', access: 'open', url: 'https://x.test/mcp' };
  const catalog = (state) => async () => readCatalog({ version: 1, updated: new Date().toISOString(), items: [{ repo: 'me/x', state, gain_week: 1200, page: 'https://ranker.flisk.si/p/me-x' }] });
  const weeks = await weeksFrom([s], repoOf, catalog('listed'));
  assert.deepEqual(weeks, { x: { slug: 'me-x', week: 1200 } });
  assert.ok(page([s], weeks).includes('<a class="gain" href="https://ranker.flisk.si/p/me-x">+1,200 stars this week</a>'));
  assert.deepEqual(await weeksFrom([s], repoOf, catalog('blocked')), {});
  assert.deepEqual(await weeksFrom([s], repoOf, async () => { throw new Error('down'); }), {});
  assert.ok(render([...all, { ...s, group: 'Community servers' }], weeks).includes('https://ranker.flisk.si/badge/me-x.svg?period=weekly&size=small'));
});

test('the questions on top name a tool that the server has', () => {
  for (const [id, tool] of ASKS) assert.ok(all.find((s) => s.id === id)?.tools?.includes(tool), `${id} ${tool}`);
});

test('the cabinet has every server, and no HTML from the list', () => {
  const html = cabinetPage(all);
  for (const s of all) assert.ok(html.includes(`data-name="${s.name}"`), s.id);
  assert.ok(!cabinetPage([{ id: 'x', name: '<b x>', group: 'More', site: 'https://x.test', text: '"><script>', access: 'open', url: 'https://x.test' }]).includes('<b x>'));
});

test('one block holds every server that fits the app, and names the others', () => {
  const pick = [
    { id: 'open', url: 'https://a.test/mcp', access: 'open' },
    { id: 'key', url: 'https://b.test/mcp', access: 'key' },
    { id: 'npx', access: 'local', command: ['npx', '-y', 'b'] },
    { id: 'pwd', access: 'local', command: ['bun', '$PWD/a.ts'] },
  ];
  for (const app of Object.keys(APPS)) {
    const kit = kitOf(app, pick);
    if (kit.link) continue;
    assert.equal(pick.filter((s) => kit.text.includes(s.url ?? s.command.at(-1))).length + kit.leftOut.length, pick.length, app);
  }
  assert.deepEqual(JSON.parse(kitOf('cursor', pick).text), { mcpServers: { open: { url: 'https://a.test/mcp' }, key: { url: 'https://b.test/mcp', headers: { Authorization: 'Bearer YOUR_KEY' } }, npx: { command: 'npx', args: ['-y', 'b'] } } });
  assert.deepEqual(JSON.parse(kitOf('vscode', pick.slice(0, 1)).text), { servers: { open: { type: 'http', url: 'https://a.test/mcp' } } });
  assert.equal(kitOf('claude', pick).text.split('\n').length, 3);
  assert.deepEqual(kitOf('codex', pick).leftOut.map((s) => s.id), ['key', 'pwd']);
  assert.equal(kitOf('claude', []).text, '');
  // Flisk Code takes ids in one link, and no address, key or program.
  const kit = kitOf('flisk-code', pick);
  assert.deepEqual([kit.link, kit.text, kit.needsKey, kit.leftOut.map((s) => s.id)], ['flisk-code://cabinet?add=open,key', '', [], ['npx', 'pwd']]);
  assert.equal(kitOf('flisk-code', []).link, '');
  assert.equal(kitsData(pick).apps.some((a) => a.id === 'flisk-code'), false);
});

test('the cabinet and the page lead to the agents in Platform, and a yes is given on Flisk Account', () => {
  for (const html of [page(all), cabinetPage(all)]) assert.ok(html.includes('href="https://platform.flisk.si/agents"'));
  assert.ok(cabinetPage(all).includes('href="https://account.flisk.si/waiting"'));
});

test('kits.json builds the same blocks as the cabinet here', () => {
  const data = kitsData(all);
  for (const { id, key } of data.apps) {
    const fits = data.servers.filter((s) => s.add[id] !== undefined);
    const text = key ? JSON.stringify({ [key]: Object.fromEntries(fits.map((s) => [s.id, s.add[id]])) }, null, 2) : fits.map((s) => s.add[id]).join('\n');
    assert.equal(text, kitOf(id, all).text, id);
  }
});

// The names Flisk Analytics counts. Renaming one breaks the number without anything else failing.
test('a project opened and a line copied are counted', () => {
  assert.equal(page(all).match(/data-flisk-event="project_opened"/g).length, all.length);
  for (const f of ['site.js', 'cabinet.js']) assert.match(readFileSync(new URL(`docs/site/${f}`, import.meta.url), 'utf8'), /window\.flisk\?\.\('install_copied'\)/, f);
});

test('the numbers are read from the Ranker repository on GitHub, and a failed read is an error', async () => {
  const asked = [];
  const answer = (ok, status) => async (url) => { asked.push(url); return { ok, status, json: async () => ({ version: 1, updated: new Date().toISOString(), items: [{ repo: 'Me/Good', page: 'https://ranker.flisk.si/p/me-good', stars: 5 }] }) }; };
  assert.equal((await loadCatalog(answer(true, 200))).get('me/good').stars, 5);
  // Not ranker.flisk.si: it answers 403 to a GitHub runner.
  assert.deepEqual(asked, ['https://raw.githubusercontent.com/flisk-sh/awesome-github-repos/catalog/catalog.json']);
  await assert.rejects(loadCatalog(answer(false, 404)), /answered 404/);
});

test('the look: dark by default, with a light switch whose script runs before the page is drawn', () => {
  const html = page(readServers());
  assert.ok(html.indexOf('<script src="/theme.js"></script>') < html.indexOf('href="/site.css"'));
  assert.match(html, /<button type="button" class="theme" id="theme"[^>]*aria-pressed="false" hidden>/);
  assert.match(html, /<script type="module" src="\/switch\.js"><\/script>/);
  for (const f of ['theme.js', 'switch.js']) assert.ok(existsSync(new URL(`docs/site/${f}`, import.meta.url)), f);
});

test('each card offers at most three other servers, the alike ones first, and never itself', () => {
  const entry = (id, text, group = 'A', stars = 0) => ({ id, name: id, text, group, stars });
  const list = [entry('a', 'reads calendar events', 'A'), entry('b', 'writes calendar events', 'B'), entry('c', 'sends mail', 'A', 1), entry('d', 'sends texts', 'A', 9), entry('e', 'draws maps', 'C'), entry('f', 'plays music', 'C')];
  assert.deepEqual(similar(list)(list[0]).map((s) => s.id), ['b', 'd', 'c']);
  assert.deepEqual(similar(list)(list[4]).map((s) => s.id), ['f']);
});

test('the Ranker badge is not in a table, where GitHub shrinks it to nothing', () => {
  const s = { id: 'x', name: 'X', group: 'Community servers', site: 'https://github.com/me/x', text: 'Does one thing.', access: 'open', url: 'https://x.test/mcp' };
  const text = render([...all, s], { x: { slug: 'me-x' } });
  const line = text.split('\n').find((l) => l.includes('ranker.flisk.si/badge/me-x.svg'));
  assert.ok(line && !line.trimStart().startsWith('|') && !line.includes('<td'), line);
});

test('the home page loads the trending band and its headers let it ask Ranker', () => {
  assert.match(readFileSync(new URL('site.mjs', import.meta.url), 'utf8'), /<script src="\/rising\.js" data-kind="agents\/mcp" defer>/);
  const headers = readFileSync(new URL('docs/site/_headers', import.meta.url), 'utf8');
  const allowed = new Set(headers.split(/[\s;]+/));
  assert.ok(allowed.has('https://ranker.flisk.si') && allowed.has('https://avatars.githubusercontent.com'));
  assert.ok(!readFileSync(new URL('docs/site/rising.js', import.meta.url), 'utf8').includes('innerHTML'));
});

test('the list sorts and filters like Ranker', () => {
  const s = readServers()[0];
  const html = page([s], { [s.id]: { slug: 'me-x', stars: 2000, day: 5, week: 0, month: 40, year: 90, language: 'Go', verified: true } });
  for (const control of ['name="period" value="day"', 'name="period" value="week" checked', 'name="sort" value="gain"', 'name="stars"', 'name="verified"', 'name="rising"', 'type="reset"']) assert.ok(html.includes(control), control);
  assert.ok(html.includes('data-lang="Go" data-verified="1" data-day="5" data-month="40" data-year="90"'));
  assert.match(html, /<a class="gain" href="https:\/\/ranker\.flisk\.si\/p\/me-x" hidden>/);
  assert.ok(!html.includes('name="lang"'), 'one language, so no language filter');
  for (const control of ['name="period"', 'name="stars"', 'name="verified"', 'name="rising"']) assert.ok(!page([s]).includes(control), control);
});

// docs/gel.json says what counts as finished (docs/adr/0110 of flisk-sh/gel). A renamed event would count nobody.
test('the event that counts as finished is sent by the page', () => {
  const { event } = JSON.parse(readFileSync(new URL('docs/gel.json', import.meta.url), 'utf8')).finished;
  for (const file of ['docs/site/site.js', 'docs/site/cabinet.js']) assert.ok(readFileSync(new URL(file, import.meta.url), 'utf8').includes(`window.flisk?.('${event}')`), file);
});
