# 0002: Every server has a card

Status: accepted, 2026-12-26

## Context

Glama gives each MCP server a picture for its README, and the Flisk CLI README shows one. It has grades and numbers, and it does not say what the server does. A card in other people's READMEs also brings visitors to the list.

## Decision

1. The website has a card for each server, `https://mcps.flisk.si/card/<id>.svg`, and a line of Markdown to copy.
2. **The card says what the server does:** its name, its sentence, and what it needs from you. No grades, because we do not test quality.
3. **It is calm:** one flat colour taken from the icon, a big icon, two sizes of text. No glow, no gradient behind text, no movement. A first version had all three and looked like every other generated card.
4. It follows the light or dark setting of the reader's computer.
5. It is a file that is made with the site. GitHub shows an SVG as a picture and loads nothing for it, so the typeface and the icon are inside (about 50 KB). A visit costs no Worker request.
6. A server that is not Flisk's gets its first letter. We do not copy logos.

## Alternatives

- **A PNG.** Works everywhere, but it is not sharp at every size, and it needs a browser in the build.
- **Numbers such as stars.** They are old the day after the build, and they say nothing about the server.

## Consequences

- When a server is removed, its card is gone and a README that shows it has a broken picture.
- GitHub keeps a copy of a picture for some time, so a change to a card shows up later.
