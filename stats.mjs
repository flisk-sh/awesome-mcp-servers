// The numbers on the cards (docs/adr/0002): node stats.mjs > stats.json, once a day in .github/workflows/stats.yml.
// Everything is read from its source. A number that cannot be read is left out, never guessed.
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { rpc } from './build.mjs';
import { GROUPS, readServers, repoOf } from './list.mjs';

const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const token = process.env.GITHUB_TOKEN;
const get = (url, headers) => fetch(url, { headers: { 'user-agent': 'flisk-awesome-mcp-servers/1.0', ...headers }, signal: AbortSignal.timeout(20_000) });
const github = (path) => get(`https://api.github.com/repos/${path}`, { accept: 'application/vnd.github+json', ...(token && { authorization: `Bearer ${token}` }) });

/** The last page of a list with one item on each page is the length of the list. */
export const lengthFrom = (link, items) => Number(/[?&]page=(\d+)>; rel="last"/.exec(link ?? '')?.[1] ?? items.length);

async function ofRepo(repo) {
  const res = await github(repo);
  if (!res.ok) return {};
  const { stargazers_count: stars, forks_count: forks, license } = await res.json();
  const known = license?.spdx_id && license.spdx_id !== 'NOASSERTION' ? license.spdx_id : undefined;
  const [people, commits] = await Promise.all([github(`${repo}/contributors?per_page=100`), github(`${repo}/commits?per_page=1`)]);
  const found = people.ok ? await people.json() : [];
  // A full page means that there are more of them, and then we do not know how many are bots.
  const humans = found.length && found.length < 100 ? found.filter((p) => p.type === 'User').length : undefined;
  const total = commits.ok ? lengthFrom(commits.headers.get('link'), await commits.json()) : undefined;
  // GitHub counts the weeks when it is first asked and answers 202 until it is done.
  let weeks;
  for (let i = 0; i < 8 && !weeks; i += 1) {
    const activity = await github(`${repo}/stats/commit_activity`);
    if (activity.status === 200) weeks = (await activity.json()).slice(-26).map((w) => w.total);
    else await wait(4000);
  }
  return { stars, forks, licence: known, contributors: humans, commits: total, weeks };
}

async function ofNpm(name) {
  const res = await get(`https://api.npmjs.org/downloads/point/last-month/${name}`);
  return res.ok ? { downloads: (await res.json()).downloads } : {};
}

/** How long an open server takes to say which tools it has: the middle one of five. */
async function ofServer(url) {
  const hello = await rpc(url, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'awesome-mcp-servers', version: '1' } });
  const times = [];
  for (let i = 0; i < 5; i += 1) {
    const start = performance.now();
    const { status } = await rpc(url, 'tools/list', {}, hello.session);
    if (status !== 200) return {};
    times.push(performance.now() - start);
  }
  return { ms: Math.round(times.sort((a, b) => a - b)[2]) };
}

// The checks of OpenSSF Scorecard that read the code and its workflows. The others are about how a team works, such as code review.
const CHECKS = 'Binary-Artifacts,Dangerous-Workflow,Pinned-Dependencies,Security-Policy,Token-Permissions,Vulnerabilities';

/** The score from what the scanner printed: 0 to 10. A check that could not run has -1, and then there is no score. */
export function securityFrom(json) {
  const { score, checks = [] } = JSON.parse(json);
  if (typeof score !== 'number' || score < 0 || !checks.length || checks.some((c) => c.score < 0 && c.name !== 'Pinned-Dependencies')) return undefined;
  return score;
}

/** Runs the scanner on a repository. Only where SCORECARD_IMAGE is set, which is in .github/workflows/stats.yml. */
async function ofScanner(repo) {
  const { stdout } = await promisify(execFile)('docker', ['run', '--rm', '-e', 'GITHUB_AUTH_TOKEN', process.env.SCORECARD_IMAGE, `--repo=github.com/${repo}`, `--checks=${CHECKS}`, '--format=json'],
    { env: { ...process.env, GITHUB_AUTH_TOKEN: token }, timeout: 180_000, maxBuffer: 50_000_000 });
  return { security: securityFrom(stdout) };
}

// The repository of an official server is often a guide or a client, and not the server that runs. A score of it would be about something else.
const isScanned = (s) => GROUPS.find((g) => g.title === s.group)?.by !== 'official';

export async function statsOf(s) {
  const repo = repoOf(s);
  const parts = await Promise.allSettled([repo && ofRepo(repo), s.npm && ofNpm(s.npm), s.access === 'open' && ofServer(s.url), repo && process.env.SCORECARD_IMAGE && isScanned(s) && ofScanner(repo)]);
  for (const p of parts) if (p.status === 'rejected') console.error(`${s.id}: ${String(p.reason?.message).replace(/[\r\n]+/g, ' ').slice(0, 300)}`);
  return Object.assign({}, ...parts.map((p) => p.value || {}));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const queue = readServers();
  const servers = {};
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const s = queue.shift(); servers[s.id] = await statsOf(s); } }));
  const sorted = Object.fromEntries(Object.entries(servers).sort(([a], [b]) => a.localeCompare(b, 'en')));
  process.stdout.write(`${JSON.stringify({ date: new Date().toISOString().slice(0, 10), servers: sorted }, null, 1)}\n`);
}
