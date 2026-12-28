// The ethics gate for the list (flisk-sh/connectors ADR 0174). A person approves each new server (docs/adr/0001). This leaves out a server whose
// site, address or GitHub account was blocked after that, on any Flisk site: the list is connectors.flisk.si/ethics/rules.json.
// `ethics-rules.json` is a copy for when it cannot be read. The check, `ethics.mjs`, comes from flisk-sh/gel: never edit it here.
import { readFileSync } from 'node:fs';
import { judge, loadRules } from './ethics.mjs';
import { readServers, repoOf } from './list.mjs';

export const COPY = JSON.parse(readFileSync(new URL('ethics-rules.json', import.meta.url), 'utf8'));

export const allowed = (servers, rules = COPY) => servers.filter((s) => ![s.site, s.url, repoOf(s) && `github:${repoOf(s)}`].some((from) => from && judge(from, rules) === 'blocked'));

/** The servers that README.md and the website show. It says nothing about what it left out, because the logs are public. */
export const shownServers = async (get = fetch) => allowed(readServers(), await loadRules(get, COPY));
