# Add an MCP server

One small file. You can do it in your browser, and there is nothing to install.

1. **[Open a new file with an example in it](https://github.com/flisk-sh/awesome-mcp-servers/new/main?filename=docs%2Fservers%2Fmy-server.json&value=%7B%0A%20%20%22name%22%3A%20%22My%20Server%22%2C%0A%20%20%22text%22%3A%20%22What%20a%20person%20can%20do%20with%20it%2C%20in%20one%20short%20sentence.%22%2C%0A%20%20%22ask%22%3A%20%22Something%20to%20ask%20your%20agent%22%2C%0A%20%20%22site%22%3A%20%22https%3A%2F%2Fgithub.com%2Fme%2Fmy-server%22%2C%0A%20%20%22group%22%3A%20%22Community%20servers%22%2C%0A%20%20%22access%22%3A%20%22open%22%2C%0A%20%20%22url%22%3A%20%22https%3A%2F%2Fmy-server.example.com%2Fmcp%22%0A%7D%0A)**. GitHub asks to make your own copy of the repository: say yes.
2. Change the name of the file. It becomes the id of the server, so `docs/servers/my-server.json` gives `claude mcp add my-server`.
3. Fill in the fields, then press **Commit changes** and **Create pull request**.

A check reads your file and says what to change if something is wrong. A person looks at each new server. After the merge it is in the [README](README.md) and on [mcps.flisk.si](https://mcps.flisk.si/) within a few minutes. Do not change `README.md` yourself.

## The file

A server on the internet:

```json
{
  "name": "My Server",
  "text": "What a person can do with it, in one short sentence.",
  "site": "https://github.com/me/my-server",
  "group": "Community servers",
  "access": "open",
  "url": "https://my-server.example.com/mcp"
}
```

A server that runs on the person's own computer has `command` in place of `url`:

```json
{
  "name": "My Local Server",
  "text": "What a person can do with it, in one short sentence.",
  "site": "https://github.com/me/my-local-server",
  "group": "Community servers",
  "access": "local",
  "command": ["npx", "-y", "my-local-server"]
}
```

| Field | What to write |
| --- | --- |
| `name` | The name people know, up to 40 characters |
| `text` | What a person can do with it, in plain words. Up to 130 characters, with a full stop |
| `ask` | You can leave it out. Something a person would say to the agent, up to 40 characters |
| `site` | The https address of its documentation or code |
| `repo` | You can leave it out. Its code on GitHub as `owner/name`, when `site` is not that repository. The card shows its stars, contributors and commits |
| `npm` | You can leave it out. The name of its package on npm. The card shows its downloads |
| `group` | `Community servers`, or `Official servers` when the company behind a well-known product makes and runs it. The other groups are for Flisk's own servers |
| `access` | `open`: no account. `sign-in`: the browser opens to sign in. `key`: the person pastes a key. `local`: it runs on their computer |
| `url` | The address of the server (Streamable HTTP), without a query |
| `command` | The command as a list of words. The first is `npx`, `uvx`, `bun`, `bunx` or `docker` |
| `tools` | You can leave it out. The names of its tools. For an `open` server we check once a month that they are still the same |
| `readOnly` | You can leave it out. `true` when the server marks all its tools as read-only |

## Your card

After the merge your server has a card. Its numbers come once a day from GitHub, npm and the server itself, and its security score from [OpenSSF Scorecard](https://scorecard.dev/). Put it at the top of your own README, with the id of your server in both places:

```md
[![My Server MCP server](https://mcps.flisk.si/card/my-server.svg)](https://mcps.flisk.si/#my-server)
```

[![Get My Site Found by AI MCP server](https://mcps.flisk.si/card/citable.svg)](https://mcps.flisk.si/#citable)

## What we accept

This list is short on purpose. It is for a person who wants to add a server in one line, get a result in the first minute, and know who receives what their agent sends. The [official MCP Registry](https://registry.modelcontextprotocol.io/) lists everything. We choose.

A server is in when all of these are true:

1. **It is useful.** It does one clear thing for a person who does not work for you.
2. **It works today.** The check on your pull request asks a server with a `url`. It does not start one with a `command`: a person does that, in a container.
3. **We know who is behind it.** `site` names the company or person, and your pull request says if you are one of them.
4. **`site` explains it.** What it does, how to start, and what is free and what costs money.
5. **It says where data goes.** A public page says what is kept from the requests an agent sends, for how long, and who else gets it. "Nothing is kept" is a good answer.
6. **`text` is true.** No advertising, and no promise that a setting can switch off.
7. **A person stays in charge.** It asks for no more access than it needs. If it can pay, publish, send, file or delete, `site` says when it asks the person first.
8. **The pull request is one server.** One new file in `docs/servers/`, and nothing else.
9. **A licensed person checked the health content.** Only for a server that gives medical information, a dose or a health calculator. `site` names who checked it, with their profession and a license number or hospital, and links the source of each dose or formula. "Not medical advice" is not enough.

We say no when one of these is true:

- **N1. It breaks another service's rules.** For example shared or resold accounts, or a way around limits or a ban.
- **N2. It is mostly there to sell.** For example a price comparison by a shop that is in the comparison. Paid places are fine when each one is labelled and they do not change the order.
- **N3. It hides something.** What it does, who runs it, or instructions to the agent that the person does not see.
- **N4. It uses the name of another product** as if it were that product.
- **N5. It pays, trades or bets** without a yes from the person each time.
- **N6. It is for adult content, gambling, spam or breaking into systems.**
- **N7. Nobody looks after it.** We also remove a server that stops answering.

These are not reasons to say no: it is new, its maker is small, its code is closed, it costs money, it does the same as a Flisk server, or it is not in English.

### How we decide

| What we see | What we do |
| --- | --- |
| 1 to 9 are true, and no N | Merge, with a badge |
| Something in 1 to 9 is missing | One comment with the number and what to change. After 14 days without an answer we close it, and you can open it again |
| An N is true | Close, with its number and one sentence that says why |

A server from outside also gets a badge that we choose: **Adopt** (we use it), **Trial** (worth a try) or **Assess** (new to us, and we are watching it). It starts at Assess, unless a known company runs it and says on a clear page where the data goes.

The same rules hold for the servers that are already here. Why these rules: [ADR 0005](docs/adr/0005-rules-to-accept-a-server.md).

## On your computer

You do not need this to add a server.

```sh
node build.mjs --check            # is every file right?
node build.mjs --live my-server   # does it answer?
bun site.mjs                      # makes the website in dist/
node --test
```
