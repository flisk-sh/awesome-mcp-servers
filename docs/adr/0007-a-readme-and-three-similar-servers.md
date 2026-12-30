# 0007: A README and three similar servers on each card

Status: accepted, 2026-12-29. The owner asked for both on every Flisk list. The reasons and the other options are in [ADR 0002 of listing-template](https://github.com/flisk-sh/listing-template/blob/main/docs/adr/0002-a-readme-button-and-three-similar-on-hover.md).

## Decision

1. A card of a server with a repository has a README button. The visitor's browser asks GitHub for it, and it is shown in a frame that cannot run scripts.
2. Resting the pointer or the keyboard on a card shows up to three similar servers, worked out when the site is built.

This site does not use `kit/`, so `similar.mjs` and `docs/site/readme.js` are copies. A change in the template is copied by hand.
