# 0006: The stars of the week come from Flisk Ranker

Status: accepted, 2026-12-29

## Context

The list says how many stars a server has in total, not which ones grow now. The catalogs of [skills](https://github.com/flisk-sh/awesome-claude-skills), [apps](https://github.com/flisk-sh/awesome-claude-apps) and [agents](https://github.com/flisk-sh/awesome-claude-agents) show the stars gained this week from [Flisk Ranker](https://ranker.flisk.si), and this list should too.

## Decision

1. `ranker.mjs` reads Ranker's `catalog.json`, the same way as the apps and agents catalogs.
2. The website shows the week's stars on a card, with a link to Ranker, and can rank by them ("Rising").
3. In the README, the lists of official and community servers have Ranker's live badge, so a new number needs no commit. They were tables until 2026-12-30: GitHub shrinks a picture in a table cell, and the 384 pixel badge came out 42 by 2.
4. **Without Ranker the site is still made**, only without these numbers. The gate of this list is its own ([gate.mjs](../../gate.mjs)), so nothing blocked is shown then.

## Alternatives

- **Count it in `stats.mjs`.** It would need a history of stars that Ranker already has.
- **The badge on the cards of our own servers too.** Most of those repositories are new and have few stars.

## Consequences

- A server whose repository is not on Ranker has no number. Ranker's hourly job adds the repositories of this list.
