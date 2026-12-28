# 0001: One file for each server

Status: accepted, 2026-12-26

## Context

The list is shown in two places: `README.md` on GitHub and the website mcps.flisk.si. People outside Flisk should be able to add an MCP server, and it should then be in both places without more work for them or for us.

The first version had one `servers.json` for everything. A person who added a server also had to run a script and commit the new `README.md`, which means a clone and Node.js. Two people who added a server at the same time changed the same file and got a conflict.

The line that we show is pasted into a terminal by other people. So a file from a stranger must not be able to put a second command in it.

## Decision

1. **One server is one file**, `docs/servers/<id>.json`. The name of the file is the id. Nothing else has to change.
2. **The button "Add a server"** opens GitHub's page for a new file with an example in it. GitHub makes the fork and the pull request.
3. **A pull request is checked by `list.mjs`**, which says in plain words what to change. Then the servers that the pull request adds or changes are asked if they answer.
4. **An address and a command can only hold characters that mean nothing to a shell**, and a command starts with one of a few known programs. The tests try the usual tricks.
5. **A person approves each new server.** The check cannot see what a server does with the data it gets.
   A server whose site, address or GitHub account is blocked later on [the list for all of Flisk](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0174-an-ethics-gate-for-everything-that-comes-in.md) is left out by the next build, within a day (`gate.mjs`, since 2026-12-28).
6. **After a merge, two jobs run:** one writes `README.md` and commits it to main, and one builds the website and deploys it. A contributor never touches `README.md`.
7. **Three kinds of servers**, in this order: by Flisk, official, community. The community group shows up with its first server.

```text
docs/servers/my-server.json ── pull request ── check ── a person approves ── merge ─┬─ README.md on GitHub
                                                                                    └─ mcps.flisk.si
```

## Alternatives

- **One `servers.json`.** Easy to read in one look, but it gives conflicts, and one comma in the wrong place breaks the list for everyone.
- **A form on the website.** Nicer for a person without a GitHub account. It needs a Worker, a database, protection against spam and a page to review entries. The pull request gives all of that for free.
- **Read the official MCP Registry.** It is complete, and so it is not a choice. This list is short on purpose. We may read facts from it later.
- **`README.md` in the pull request.** It is how many lists work, and it is why adding to them is a chore.

## Consequences

- A person can add a server from a phone.
- `README.md` can be a few minutes behind main.
- The job that writes `README.md` pushes to main with the repository's own token. If main is protected later, that push is refused and the job turns red. Then the job needs the flisk-gel App and a pull request.
- A server can turn bad after we approved it. The monthly check sees that it is gone or that its tools changed, not that it became harmful.
