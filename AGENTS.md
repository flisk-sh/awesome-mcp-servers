# AGENTS.md

<!-- gel:principles:start -->
## Flisk principles

These hold for every Flisk repository. This repository's own documents win where they differ.

- Before you change what a person sees, or decide what to build: [product principles](https://github.com/flisk-sh/.github/blob/main/docs/PRODUCT.md) and [design principles](https://github.com/flisk-sh/.github/blob/main/docs/DESIGN.md).
- Before you add or change what a person can do on a product: [a program can do it too](https://github.com/flisk-sh/.github/blob/main/docs/PRODUCT.md#a-program-can-use-it-too), through one main way in (a script tag or SDK, an HTTP API, or MCP, chosen by who uses it), or with a written reason why not.
- Before you add or judge a security measure: the [threat model](https://github.com/flisk-sh/.github/blob/main/docs/SECURITY.md). It says what we accept, too.
- Before you name a thing, in code or on a page: the [shared glossary](https://github.com/flisk-sh/.github/blob/main/docs/GLOSSARY.md). One thing has one word in every repository, and here the shared word wins over a repository's own.
- Before you open a pull request: run `/code-review` on the change and check the result in the running product ([why](https://github.com/flisk-sh/.github/blob/main/docs/adr/0009-claude-reviews-and-the-merge-job-approves.md)).
- A pull request that fixes a bug names the kind of mistake and what keeps it away, each on a line of its own in its description: `Mistake: list-read-one-page` and `Keeps: rule unread-page`. The second time a kind is seen, a test of one case is not enough ([why](https://github.com/flisk-sh/gel/blob/main/docs/adr/0105-a-fix-says-what-keeps-its-mistake-away.md)).
- A pull request that waits for the owner stays a draft and says for what, on a line of its own in its description: `Waits for: the owner, to say if it goes live`. Without that line it counts as forgotten after three hours ([why](https://github.com/flisk-sh/gel/blob/main/docs/adr/0057-a-draft-that-waits-for-the-owner-is-told-from-a-forgotten-one.md)).

GEL writes this block. Change it [in flisk-sh/gel](https://github.com/flisk-sh/gel/blob/main/lib/batch/principles.mjs).
<!-- gel:principles:end -->

## This repository

One file in `docs/servers/` is one server ([ADR 0001](docs/adr/0001-one-file-for-each-server.md), fields in [CONTRIBUTING.md](CONTRIBUTING.md)). `list.mjs` reads and checks them, `build.mjs` makes `README.md`, `gate.mjs` leaves out what is blocked for all of Flisk, `site.mjs` makes mcps.flisk.si (`docs/site/` has its styles and script), `card.mjs` makes the card of each server ([ADR 0002](docs/adr/0002-every-server-has-a-card.md)) with the numbers that `stats.mjs` puts on the branch `stats` each day, `ranker.mjs` reads the stars of the week from Flisk Ranker ([ADR 0006](docs/adr/0006-stars-of-the-week-from-ranker.md)), and `commands.mjs` holds the line for each app. `/cabinet/` is the servers a person keeps, in their browser only ([ADR 0003](docs/adr/0003-a-cabinet-in-the-browser.md)).

A merge to main writes `README.md` and deploys the site. Never edit `README.md` by hand. Before you push: `node --test` and `node build.mjs --check`.
