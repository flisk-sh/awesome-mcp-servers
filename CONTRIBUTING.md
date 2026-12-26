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

- It works today, and `site` says what it does and how to use it.
- It does one clear thing for a person, and `text` says so without advertising.
- It asks for no more access than it needs, and it says where data goes.
- One server for each pull request.

We say no to a server that hides what it does, that copies the name of another product, or that nobody looks after. We remove a server that stops answering.

## On your computer

You do not need this to add a server.

```sh
node build.mjs --check            # is every file right?
node build.mjs --live my-server   # does it answer?
bun site.mjs                      # makes the website in dist/
node --test
```
