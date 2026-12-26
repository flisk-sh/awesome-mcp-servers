# 0002: Every server has a card

Status: accepted, 2026-12-26

## Context

Glama gives each MCP server a picture for its README, and the Flisk CLI README shows one. It has grades and numbers, and it does not say what the server does. A card in other people's READMEs also brings visitors to the list.

## Decision

1. The website has a card for each server, `https://mcps.flisk.si/card/<id>.svg`, and a line of Markdown to copy.
2. **The card says what the server does and shows real numbers.** Up to three of: npm downloads in the last month, GitHub stars, the time to answer, contributors, commits, tools. Next to them a chart of the commits of each week, for at most 26 weeks. No grades, because we do not test quality.
3. **Each number is read from its source** by `stats.mjs`, once a day, and the card says of which day it is. A number that cannot be read is left out. So is one that is too small to say something, such as fewer than 1,000 downloads or 50 stars.
4. **It is calm:** one flat colour taken from the icon, for the icon and the chart. No glow, no gradient behind text, no movement. A first version had all three and looked like every other generated card. A second one was calm but had no numbers, and said less than Glama's.
5. It follows the light or dark setting of the reader's computer.
6. It is a file that is made with the site. GitHub shows an SVG as a picture and loads nothing for it, so the typeface and the icon are inside (about 50 KB). A visit costs no Worker request.
7. A server that is not Flisk's gets its first letter. We do not copy logos.

## Alternatives

- **A PNG.** Works everywhere, but it is not sharp at every size, and it needs a browser in the build.
- **A picture that is made for each visitor.** Its numbers are always new, but every view of every README would cost a Worker request, and the free plan has a daily limit.
- **Numbers in a file on main.** It would be a commit on main each day. They are on the branch `stats`, with one commit a day, which also keeps their history.

## Consequences

- When a server is removed, its card is gone and a README that shows it has a broken picture.
- GitHub keeps a copy of a picture for some time, so a change to a card shows up later.
