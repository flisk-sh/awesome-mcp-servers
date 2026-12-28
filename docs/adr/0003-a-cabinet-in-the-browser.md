# 0003: A cabinet for your servers, and the look of the Flisk family

Status: accepted, 2026-12-27

## Context

The owner asked for two things: that mcps.flisk.si looks like the new Fleet, Host, Code and Inference sites, and that a person gets a cabinet for their MCP servers, on this site and in Platform.

The site could give one line for one server. A person who uses six servers copied six lines, and did it again for the next app and the next computer. Nothing here remembered what they use.

There is a second kind of thing that belongs in a cabinet: which agents signed in to [Flisk Connectors](https://connectors.flisk.si), what they did, and which changes wait for a yes. That is private, and it is in the database of Flisk Connectors. This site is static files without a sign-in.

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. Nobody has used any of them yet, so no confidence is above 6.

| Option | Impact | Confidence | Ease | ICE |
|---|---|---|---|---|
| **A. The servers you keep stay in the browser here. What is private is shown in Platform, where people are signed in already.** | 8 | 6 | 7 | **336** |
| B. This site gets a Worker, a sign-in and a database, and shows both | 9 | 6 | 3 | 162 |
| C. The new look, and links to Flisk Account | 3 | 6 | 9 | 162 |

## Decision

1. **Option A.** `/cabinet/` shows the servers a person keeps, and one block that adds them all to Claude Code, Claude, Cursor, VS Code, Codex or Gemini CLI.
2. **The list of names is in `localStorage`** and is not sent to us. It holds no key: a server that needs one gets `YOUR_KEY` in the block, and the page says for which.
3. **The block says what it leaves out.** An app that cannot add a server this way gets the others, and the page names the rest.
4. **A set can be shared with a link**, `/cabinet/#citable,stripe`. The page names the servers and asks first. A link never changes a cabinet by itself, and it can only name servers that are in the list.
5. **Agents that signed in and changes that wait** are linked from the cabinet. Platform shows them at `platform.flisk.si/agents`, read only (ADR 0170 in flisk-sh/connectors). A yes, a no and a disconnect stay on Flisk Account.
6. **The look** is the one of the family: the grid with lines, big calm headings with one word in Handjet, one accent colour (teal, from the icon), a 3D mark on the first screen, and the shared Flisk bar and footer.
7. **The first screen shows real questions**, each with the server that answers it and the tool that it runs. A test checks that the server has that tool. All numbers come from the list.
8. **Flisk Code gets a link in place of a block** (added 2026-12-28, [its ADR-188](https://github.com/flisk-sh/code/blob/main/docs/adr/0188-cabinet-of-mcp-servers.md)): `flisk-code://cabinet?add=<ids>`. It carries ids only; the app reads the rest from `servers.json` and turns a server on after a yes. Programs that run on the computer are left out. Platform's `kits.json` has no entry for it.

## Alternatives for the 3D mark

- **Only a picture** weighs less (the script is about 600 KB before it is compressed), but the other sites of the family have a mark that moves. So the picture is in the page, and the 3D mark takes its place when the script has loaded.
- **A smaller library.** `three.min.js` is the same file that Fleet uses. It loads after the page and only on the first page, not in the cabinet.

## Consequences

- A cabinet is in one browser. The link is the way to another one, and clearing the browser's data empties it.
- A server that leaves the list also leaves every cabinet.
- `/cabinet/` needs JavaScript. The list with a line for each server works without it.
- With "reduce motion" on, nothing moves and nothing is missing.

![The site before, the new first screen, and the cabinet in light and dark](0003-before-and-after.jpg)
