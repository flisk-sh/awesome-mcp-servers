# 0007. The site looks like the other Flisk lists

Date: 2026-12-30. Status: accepted. Replaces the look of [ADR 0003](0003-a-cabinet-in-the-browser.md); what the cabinet does stays.

## Context

The lists of apps and agents took the look of ranker.flisk.si from [listing-template](https://github.com/flisk-sh/listing-template). The owner wants the lists to look alike.

## Decision

mcps.flisk.si takes the same colours, type, thin lines and light and dark switch, and shows the servers as rows. Dark is the default. Nothing a person can do is taken away: search, the app picker, ranking, the cards for a README and the cabinet stay, and so does the picture on top.

## Alternatives

Move the site onto the `kit/` of listing-template. The kit has no app picker, no cabinet and no server cards, so those would be lost or the kit would have to grow them first.

## Consequences

The look is a copy here: a change in listing-template does not reach this site by itself.
