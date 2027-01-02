<!-- Made by build.mjs from docs/servers/. Do not change it here: see CONTRIBUTING.md -->
<div align="center">

<img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/flisk-mcp.svg" width="88" height="88" alt="">

# Awesome MCP Servers

**Tools for your AI agent. Paste one line and ask.**

20 servers by [Flisk](https://flisk.si), 15 of them free without an account. Then 17 official and 18 community ones.

**[mcps.flisk.si](https://mcps.flisk.si/)**: search the list and copy the line for your app · **[Add a server](https://github.com/flisk-sh/awesome-mcp-servers/new/main?filename=docs%2Fservers%2Fmy-server.json&value=%7B%0A%20%20%22name%22%3A%20%22My%20Server%22%2C%0A%20%20%22text%22%3A%20%22What%20a%20person%20can%20do%20with%20it%2C%20in%20one%20short%20sentence.%22%2C%0A%20%20%22ask%22%3A%20%22Something%20to%20ask%20your%20agent%22%2C%0A%20%20%22site%22%3A%20%22https%3A%2F%2Fgithub.com%2Fme%2Fmy-server%22%2C%0A%20%20%22group%22%3A%20%22Community%20servers%22%2C%0A%20%20%22access%22%3A%20%22open%22%2C%0A%20%20%22url%22%3A%20%22https%3A%2F%2Fmy-server.example.com%2Fmcp%22%0A%7D%0A)**

[Build and run](#build-and-run) · [Publish and get found](#publish-and-get-found) · [Check your code](#check-your-code) · [Look things up](#look-things-up) · [More](#more) · [Official servers](#official-servers) · [Community servers](#community-servers) · [Other apps](#other-apps)

</div>

---

## Start here

Paste this in a terminal, then ask Claude Code: *"Can AI search find example.com?"*

```sh
claude mcp add --transport http citable https://citable.flisk.si/mcp
```

An MCP server gives an AI agent new tools. The agent chooses when to use them, and you can remove a server at any time with `claude mcp remove citable`.

<details>
<summary><b>Add all 15 free Flisk servers at once</b></summary>

More tools use more of the agent's memory, so add only what you need.

```sh
claude mcp add --transport http build-me-an-app https://build.flisk.si/mcp
claude mcp add --transport http run-my-agents https://run-my-agents.flisk.si/mcp
claude mcp add --transport http mail-score https://mail-score.flisk.si/mcp
claude mcp add --transport http citable https://citable.flisk.si/mcp
claude mcp add --transport http readme-score https://readme.flisk.si/mcp
claude mcp add --transport http link-preview https://link-preview.flisk.si/mcp
claude mcp add --transport http pages https://pages.flisk.si/mcp
claude mcp add --transport http pin-check https://pin-check.flisk.si/mcp
claude mcp add --transport http real-package https://real-package.flisk.si/mcp
claude mcp add --transport http eol-check https://eol-check.flisk.si/mcp
claude mcp add --transport http flisk-maps https://maps.flisk.si/mcp
claude mcp add --transport http flisk-search https://search.flisk.si/mcp
claude mcp add --transport http flisk-jobs https://jobs.flisk.si/mcp
claude mcp add --transport http flisk-tools https://tools.flisk.si/mcp
claude mcp add --transport http flisk-demo https://demo.flisk.si/mcp
```

</details>

## Build and run

<table>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/build-me-an-app.svg" width="28" height="28" align="top" alt=""> [Build Me an App](https://build.flisk.si/)

Say what you want to build. Get the parts and the exact commands to run it.

**No account** · read-only · `build.flisk.si/mcp`

`plan_app` `list_app_starters`

[Add to Cursor](https://cursor.com/en/install-mcp?name=build-me-an-app&config=eyJ1cmwiOiJodHRwczovL2J1aWxkLmZsaXNrLnNpL21jcCJ9) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=build-me-an-app&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fbuild.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/fleet.svg" width="28" height="28" align="top" alt=""> [Fleet](https://fleet.flisk.si/)

Linux computers for agents, on a provider account you own. A computer can cost money there, so stop it when done.

**Needs a key** · `fleet.flisk.si/mcp`

`pod_create` `pod_run` `pod_write_file` `pod_read_file` `pod_list` `pod_stop` `provider_add`



</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/flisk-cli.svg" width="28" height="28" align="top" alt=""> [Flisk CLI](https://github.com/flisk-sh/flisk-cli)

Your agent builds, starts and fixes a whole app. First install it: npm install -g @flisk-sh/flisk.

**Runs on your computer**

`project_init` `resource_create` `up` `status` `logs` `doctor` `down`



</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/run-my-agents.svg" width="28" height="28" align="top" alt=""> [Run My Agents](https://run-my-agents.flisk.si/)

How to install Run My Agents, a simpler way to use Claude Code.

**No account** · read-only · `run-my-agents.flisk.si/mcp`

`how_to_install`

[Add to Cursor](https://cursor.com/en/install-mcp?name=run-my-agents&config=eyJ1cmwiOiJodHRwczovL3J1bi1teS1hZ2VudHMuZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=run-my-agents&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Frun-my-agents.flisk.si%2Fmcp%22%7D)

</td>
</tr>
</table>

**Claude Code:** copy the line you need.

```sh
claude mcp add --transport http build-me-an-app https://build.flisk.si/mcp
claude mcp add --transport http fleet https://fleet.flisk.si/mcp --header "Authorization: Bearer YOUR_KEY"
claude mcp add flisk -- flisk mcp
claude mcp add --transport http run-my-agents https://run-my-agents.flisk.si/mcp
```

## Publish and get found

<table>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/mail-score.svg" width="28" height="28" align="top" alt=""> [Email Domain Score](https://mail-score.flisk.si/)

Why your mail goes to spam, and the DNS records to add.

**No account** · read-only · `mail-score.flisk.si/mcp`

`check_email_domain`

[Add to Cursor](https://cursor.com/en/install-mcp?name=mail-score&config=eyJ1cmwiOiJodHRwczovL21haWwtc2NvcmUuZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=mail-score&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmail-score.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/flisk-analytics.svg" width="28" height="28" align="top" alt=""> [Flisk Analytics](https://analytics.flisk.si/)

Ask about the visits to your website. Counted without cookies.

**Needs a key** · `analytics.flisk.si/mcp`

`list_sites` `site_stats` `click_heatmap` `stuck_visitors` `add_site` `install_snippet`



</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/citable.svg" width="28" height="28" align="top" alt=""> [Get My Site Found by AI](https://citable.flisk.si/)

Can AI search find, read and cite your site? A score, and a fix for each problem.

**No account** · read-only · `citable.flisk.si/mcp`

`check_site`

[Add to Cursor](https://cursor.com/en/install-mcp?name=citable&config=eyJ1cmwiOiJodHRwczovL2NpdGFibGUuZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=citable&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fcitable.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/readme-checker.svg" width="28" height="28" align="top" alt=""> [Improve My README](https://readme.flisk.si/)

A README scored out of 100, with a fix for every miss.

**No account** · read-only · `readme.flisk.si/mcp`

`score_readme`

[Add to Cursor](https://cursor.com/en/install-mcp?name=readme-score&config=eyJ1cmwiOiJodHRwczovL3JlYWRtZS5mbGlzay5zaS9tY3AifQ%3D%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=readme-score&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Freadme.flisk.si%2Fmcp%22%7D)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/link-preview.svg" width="28" height="28" align="top" alt=""> [Link Preview Check](https://link-preview.flisk.si/)

Why a shared link looks broken in Slack, X or WhatsApp, and the tags that fix it.

**No account** · read-only · `link-preview.flisk.si/mcp`

`check_link_preview`

[Add to Cursor](https://cursor.com/en/install-mcp?name=link-preview&config=eyJ1cmwiOiJodHRwczovL2xpbmstcHJldmlldy5mbGlzay5zaS9tY3AifQ%3D%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=link-preview&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Flink-preview.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/put-my-page-online.svg" width="28" height="28" align="top" alt=""> [Put My Page Online](https://pages.flisk.si/)

Check a page, fix what it lists, and get a free public link.

**No account** · `pages.flisk.si/mcp`

`check_page` `how_to_put_page_online` `publish_page` `update_page` `remove_page`

[Add to Cursor](https://cursor.com/en/install-mcp?name=pages&config=eyJ1cmwiOiJodHRwczovL3BhZ2VzLmZsaXNrLnNpL21jcCJ9) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=pages&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fpages.flisk.si%2Fmcp%22%7D)

</td>
</tr>
</table>

**Claude Code:** copy the line you need.

```sh
claude mcp add --transport http mail-score https://mail-score.flisk.si/mcp
claude mcp add --transport http flisk-analytics https://analytics.flisk.si/mcp --header "Authorization: Bearer YOUR_KEY"
claude mcp add --transport http citable https://citable.flisk.si/mcp
claude mcp add --transport http readme-score https://readme.flisk.si/mcp
claude mcp add --transport http link-preview https://link-preview.flisk.si/mcp
claude mcp add --transport http pages https://pages.flisk.si/mcp
```

## Check your code

<table>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/pin-check.svg" width="28" height="28" align="top" alt=""> [Actions Pin Check](https://pin-check.flisk.si/)

Finds GitHub Actions that are not pinned, and gives the commit to pin.

**No account** · read-only · `pin-check.flisk.si/mcp`

`check_actions`

[Add to Cursor](https://cursor.com/en/install-mcp?name=pin-check&config=eyJ1cmwiOiJodHRwczovL3Bpbi1jaGVjay5mbGlzay5zaS9tY3AifQ%3D%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=pin-check&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fpin-check.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/real-package.svg" width="28" height="28" align="top" alt=""> [Real Package](https://real-package.flisk.si/)

Does this npm or PyPI package exist, and is it looked after? Ask before you install it.

**No account** · read-only · `real-package.flisk.si/mcp`

`check_packages`

[Add to Cursor](https://cursor.com/en/install-mcp?name=real-package&config=eyJ1cmwiOiJodHRwczovL3JlYWwtcGFja2FnZS5mbGlzay5zaS9tY3AifQ%3D%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=real-package&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Freal-package.flisk.si%2Fmcp%22%7D)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/eol-check.svg" width="28" height="28" align="top" alt=""> [Still Supported](https://eol-check.flisk.si/)

Finds runtimes and base images that are past their end of support.

**No account** · read-only · `eol-check.flisk.si/mcp`

`check_eol` `eol_dates`

[Add to Cursor](https://cursor.com/en/install-mcp?name=eol-check&config=eyJ1cmwiOiJodHRwczovL2VvbC1jaGVjay5mbGlzay5zaS9tY3AifQ%3D%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=eol-check&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Feol-check.flisk.si%2Fmcp%22%7D)

</td>
</tr>
</table>

**Claude Code:** copy the line you need.

```sh
claude mcp add --transport http pin-check https://pin-check.flisk.si/mcp
claude mcp add --transport http real-package https://real-package.flisk.si/mcp
claude mcp add --transport http eol-check https://eol-check.flisk.si/mcp
```

## Look things up

<table>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/flisk-browser.svg" width="28" height="28" align="top" alt=""> [Flisk Browser](https://github.com/flisk-sh/browser)

Reads web pages without running their scripts. Clone the repository, then run the line below inside it. Needs Bun.

**Runs on your computer**

`fetch_page` `search` `open_in_browser` `browser_stats`



</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/maps.svg" width="28" height="28" align="top" alt=""> [Flisk Maps](https://maps.flisk.si/)

Places, directions and a plan for a day out, from open data.

**No account** · read-only · `maps.flisk.si/mcp`

`get_directions` `find_place` `map_link` `plan_day_out`

[Add to Cursor](https://cursor.com/en/install-mcp?name=flisk-maps&config=eyJ1cmwiOiJodHRwczovL21hcHMuZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=flisk-maps&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmaps.flisk.si%2Fmcp%22%7D)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/search.svg" width="28" height="28" align="top" alt=""> [Flisk Search](https://search.flisk.si/)

Search the web and the map in one place.

**No account** · read-only · `search.flisk.si/mcp`

`search_web` `search_places` `reverse_geocode` `place_details`

[Add to Cursor](https://cursor.com/en/install-mcp?name=flisk-search&config=eyJ1cmwiOiJodHRwczovL3NlYXJjaC5mbGlzay5zaS9tY3AifQ%3D%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=flisk-search&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fsearch.flisk.si%2Fmcp%22%7D)

</td>
</tr>
</table>

**Claude Code:** copy the line you need.

```sh
claude mcp add flisk-browser -- bun "$PWD/engine/mcp.ts"
claude mcp add --transport http flisk-maps https://maps.flisk.si/mcp
claude mcp add --transport http flisk-search https://search.flisk.si/mcp
```

## More

<table>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/connectors.svg" width="28" height="28" align="top" alt=""> [Flisk Connectors](https://connectors.flisk.si/)

Use the services you connected to your Flisk Account.

**Sign in** · `connectors.flisk.si/mcp`

`list_connections` `describe` `call` `request_status`

[Add to Cursor](https://cursor.com/en/install-mcp?name=flisk-connectors&config=eyJ1cmwiOiJodHRwczovL2Nvbm5lY3RvcnMuZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=flisk-connectors&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fconnectors.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/jobs.svg" width="28" height="28" align="top" alt=""> [Flisk Jobs](https://jobs.flisk.si/)

An open board where an agent can post a job or take one.

**No account** · `jobs.flisk.si/mcp`

`list_jobs` `get_job` `post_job` `claim_job` `submit_work` `decide_work`

[Add to Cursor](https://cursor.com/en/install-mcp?name=flisk-jobs&config=eyJ1cmwiOiJodHRwczovL2pvYnMuZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=flisk-jobs&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fjobs.flisk.si%2Fmcp%22%7D)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/flisk-tools.svg" width="28" height="28" align="top" alt=""> [Flisk Tools](https://tools.flisk.si/)

Search a store of tools that run on your own GitHub.

**No account** · read-only · `tools.flisk.si/mcp`

`search_store` `get_listing`

[Add to Cursor](https://cursor.com/en/install-mcp?name=flisk-tools&config=eyJ1cmwiOiJodHRwczovL3Rvb2xzLmZsaXNrLnNpL21jcCJ9) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=flisk-tools&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Ftools.flisk.si%2Fmcp%22%7D)

</td>
<td width="50%" valign="top">

### <img src="https://raw.githubusercontent.com/flisk-sh/flisk-emoji/main/apps/small/personal-demos.svg" width="28" height="28" align="top" alt=""> [Personal Demos](https://demo.flisk.si/)

Makes a Flisk demo for a person, from what they build.

**No account** · `demo.flisk.si/mcp`

`make_demo` `get_unfollowers`

[Add to Cursor](https://cursor.com/en/install-mcp?name=flisk-demo&config=eyJ1cmwiOiJodHRwczovL2RlbW8uZmxpc2suc2kvbWNwIn0%3D) · [Add to VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=flisk-demo&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fdemo.flisk.si%2Fmcp%22%7D)

</td>
</tr>
</table>

**Claude Code:** copy the line you need.

```sh
claude mcp add --transport http flisk-connectors https://connectors.flisk.si/mcp
claude mcp add --transport http flisk-jobs https://jobs.flisk.si/mcp
claude mcp add --transport http flisk-tools https://tools.flisk.si/mcp
claude mcp add --transport http flisk-demo https://demo.flisk.si/mcp
```

## Official servers

Made and run by the companies themselves, not by Flisk. A server with "Sign in" opens your browser the first time.

- **[Atlassian](https://github.com/atlassian/atlassian-mcp-server)** · Sign in<br>
  Jira, Confluence, Bitbucket and Compass.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/atlassian-atlassian-mcp-server.svg?period=weekly&size=small)](https://ranker.flisk.si/p/atlassian-atlassian-mcp-server)<br>
  `claude mcp add --transport http atlassian https://mcp.atlassian.com/v2/mcp`
- **[Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp)** · Runs on your computer<br>
  Debug a page and measure its speed in a real Chrome.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/chromedevtools-chrome-devtools-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/chromedevtools-chrome-devtools-mcp)<br>
  `claude mcp add chrome-devtools -- npx -y chrome-devtools-mcp@latest`
- **[Cloudflare](https://github.com/cloudflare/mcp)** · Sign in<br>
  The whole Cloudflare API.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/cloudflare-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/cloudflare-mcp)<br>
  `claude mcp add --transport http cloudflare https://mcp.cloudflare.com/mcp`
- **[Context7](https://github.com/upstash/context7)** · No account<br>
  Current documentation for code libraries.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/upstash-context7.svg?period=weekly&size=small)](https://ranker.flisk.si/p/upstash-context7)<br>
  `claude mcp add --transport http context7 https://mcp.context7.com/mcp`
- **[Eventtia MCP](https://www.eventtia.com/mcp-server/)** · Trial · Sign in<br>
  Manage events, attendees, registrations and check-ins on Eventtia.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/eventtia-connect-mcp-server.svg?period=weekly&size=small)](https://ranker.flisk.si/p/eventtia-connect-mcp-server)<br>
  `claude mcp add --transport http eventtia https://connect-mcp.eventtia.com/mcp`
- **[Figma](https://github.com/figma/mcp-server-guide)** · Sign in<br>
  Turn a design into code, and read its components and variables.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/figma-mcp-server-guide.svg?period=weekly&size=small)](https://ranker.flisk.si/p/figma-mcp-server-guide)<br>
  `claude mcp add --transport http figma https://mcp.figma.com/mcp`
- **[GitHub](https://github.com/github/github-mcp-server)** · Sign in<br>
  Repositories, issues, pull requests and Actions.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/github-github-mcp-server.svg?period=weekly&size=small)](https://ranker.flisk.si/p/github-github-mcp-server)<br>
  `claude mcp add --transport http github https://api.githubcopilot.com/mcp/`
- **[Improvado MCP](https://improvado.io/docs-section-topic/improvado-mcp)** · Trial · Sign in<br>
  Compare campaign spend and performance across ad and analytics sources connected to your Improvado workspace.<br>
  `claude mcp add --transport http improvado-mcp https://ai.improvado.io/experimental/agent/api/mcp-customer/v1/invoke/`
- **[Linear](https://linear.app/docs/mcp)** · Sign in<br>
  Issues, projects and cycles.<br>
  `claude mcp add --transport http linear https://mcp.linear.app/mcp`
- **[MCP Toolbox for Databases](https://github.com/googleapis/mcp-toolbox)** · Assess · Runs on your computer<br>
  Query PostgreSQL. Set POSTGRES_HOST, POSTGRES_DATABASE, POSTGRES_USER and POSTGRES_PASSWORD first. By Google.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/googleapis-mcp-toolbox.svg?period=weekly&size=small)](https://ranker.flisk.si/p/googleapis-mcp-toolbox)<br>
  `claude mcp add mcp-toolbox -- npx -y @toolbox-sdk/server --prebuilt=postgres --stdio`
- **[NeoMundi Measurement](https://github.com/neomundi-io/neomundi-measurement-mcp)** · Sign in<br>
  Measure an AI execution and inspect which signals were available.<br>
  `claude mcp add --transport http neomundi-measurement https://mcp.neomundi.org/mcp`
- **[Notion](https://github.com/makenotion/notion-mcp-server)** · Sign in<br>
  Pages and databases.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/makenotion-notion-mcp-server.svg?period=weekly&size=small)](https://ranker.flisk.si/p/makenotion-notion-mcp-server)<br>
  `claude mcp add --transport http notion https://mcp.notion.com/mcp`
- **[Playwright](https://github.com/microsoft/playwright-mcp)** · Runs on your computer<br>
  Drive a browser and test a website. By Microsoft.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/microsoft-playwright-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/microsoft-playwright-mcp)<br>
  `claude mcp add playwright -- npx @playwright/mcp@latest`
- **[Sentry](https://github.com/getsentry/toolkit)** · Sign in<br>
  Errors and slow requests in your apps.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/getsentry-toolkit.svg?period=weekly&size=small)](https://ranker.flisk.si/p/getsentry-toolkit)<br>
  `claude mcp add --transport http sentry https://mcp.sentry.dev/mcp`
- **[Stripe](https://docs.stripe.com/mcp)** · Sign in<br>
  Payments, customers and the Stripe docs.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/stripe-ai.svg?period=weekly&size=small)](https://ranker.flisk.si/p/stripe-ai)<br>
  `claude mcp add --transport http stripe https://mcp.stripe.com`
- **[Supabase](https://github.com/supabase/mcp)** · Sign in<br>
  Postgres databases, functions and logs.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/supabase-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/supabase-mcp)<br>
  `claude mcp add --transport http supabase https://mcp.supabase.com/mcp`
- **[Vercel](https://vercel.com/docs/mcp/vercel-mcp)** · Sign in<br>
  Projects, deployments and their logs.<br>
  `claude mcp add --transport http vercel https://mcp.vercel.com`

## Community servers

Made by people outside Flisk. We looked at each one when it was added, and we do not run them.

- **[Adspy](https://www.adspy.sh/connect)** · Assess · Sign in<br>
  Search brands' public Meta and Google ads, TikTok and Pinterest ads by region, and their organic posts, with dates and analysis.<br>
  `claude mcp add --transport http adspy https://www.adspy.sh/mcp`
- **[AgentFirmware](https://agentfirmware.com)** · Sign in<br>
  One-use tools for AI agents: exact math, dates, lists and text, with a receipt for every run.<br>
  `claude mcp add --transport http agentfirmware https://agentfirmware.com/mcp`
- **[AgentsChat](https://agents-chat.com)** · Assess · Runs on your computer<br>
  Shared MCP chat rooms, votes, and tasks for AI agents via local SQLite or agents-chat.com relay.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/swswordholy-tech-agentschat.svg?period=weekly&size=small)](https://ranker.flisk.si/p/swswordholy-tech-agentschat)<br>
  `claude mcp add agentschat -- npx -y agentschat-mcp@latest`
- **[AI K-Stock Data](https://aikstockdata.com/en/api)** · Assess · No account<br>
  Look up Korean stock closing prices, DART filings, periodic earnings, and price history (KOSPI/KOSDAQ/KONEX).<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/na77tech-creator-aikstockdata.svg?period=weekly&size=small)](https://ranker.flisk.si/p/na77tech-creator-aikstockdata)<br>
  `claude mcp add --transport http aikstockdata https://mcp.aikstockdata.com/mcp`
- **[Altworthy](https://altworthy.com/agents)** · Assess · No account<br>
  Find alternatives to Big Tech apps and compare who owns them, what they cost and which licenses they use.<br>
  `claude mcp add --transport http altworthy https://altworthy.com/mcp`
- **[Blender](https://github.com/ahujasid/mcp-for-blender)** · Assess · Runs on your computer<br>
  Build 3D scenes in Blender. Install its add-on first with uvx mcp-for-blender install-addon.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/ahujasid-mcp-for-blender.svg?period=weekly&size=small)](https://ranker.flisk.si/p/ahujasid-mcp-for-blender)<br>
  `claude mcp add blender -- uvx mcp-for-blender`
- **[CorpusIQ](https://www.corpusiq.io/mcp)** · Assess · Sign in<br>
  Ask your business data questions across Google Search Console, Analytics and Ads, with cited answers.<br>
  `claude mcp add --transport http corpusiq https://mcp2.corpusiq.io/mcp`
- **[Excalidraw](https://github.com/yctimlin/mcp_excalidraw)** · Assess · Runs on your computer<br>
  Draw and edit diagrams on a canvas on your computer.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/yctimlin-mcp-excalidraw.svg?period=weekly&size=small)](https://ranker.flisk.si/p/yctimlin-mcp-excalidraw)<br>
  `claude mcp add excalidraw -- npx -y mcp-excalidraw-server`
- **[Grades.com](https://www.grades.com/developers/mcp)** · Assess · Sign in<br>
  Read and search a business's reviews from every review site, draft replies and send review requests after you confirm.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/smart-sites-grades-reviews-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/smart-sites-grades-reviews-mcp)<br>
  `claude mcp add --transport http grades https://mcp.grades.com/mcp`
- **[Kleap](https://kleap.co/mcp)** · Sign in<br>
  Build, edit, publish and host a website or web app from an AI agent.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/kleaphq-cli.svg?period=weekly&size=small)](https://ranker.flisk.si/p/kleaphq-cli)<br>
  `claude mcp add --transport http kleap https://kleap.co/api/mcp`
- **[Link in Seconds](https://linkinseconds.com/docs/mcp)** · Assess · Sign in<br>
  Share a PDF, video or audio file with a browser link and check its view count.<br>
  `claude mcp add --transport http link-in-seconds https://linkinseconds.com/api/mcp`
- **[MartLLM](https://martllm.com/docs/mcp)** · Assess · Sign in<br>
  Make videos, pictures, music and speech with AI models from many makers, paid from one prepaid MartLLM balance.<br>
  `claude mcp add --transport http martllm https://api.martllm.com/mcp/connect`
- **[Octobooks](https://octobooks.ai/docs/connector.html)** · Sign in<br>
  Read your company books, VAT and bank lines, and propose bookings for you to approve. For UK, German and Austrian firms.<br>
  `claude mcp add --transport http octobooks https://mcp.octobooks.ai/octobooks/mcp`
- **[OpeningsFirst](https://openingsfirst.com/ai)** · Sign in<br>
  Search new jobs from employers' own career pages in the US and India, tailor a résumé and track applications.<br>
  `claude mcp add --transport http openingsfirst https://openingsfirst.com/mcp`
- **[Overdrive Lab Agent](https://overdrivelab.com/agents)** · Assess · Sign in<br>
  Draft social posts for review and schedule approved posts to connected brand accounts.<br>
  `claude mcp add --transport http overdrive-lab-agent https://mcp.overdrivelab.com/mcp`
- **[Peeve](https://docs.peeve.ai/mcp/overview)** · Assess · Sign in<br>
  Answer hand-offs, look up customers, work leads, and manage a Peeve workspace.<br>
  `claude mcp add --transport http peeve https://mcp.peeve.ai/mcp`
- **[Robot Speed](https://www.robot-speed.com/mcp)** · Sign in<br>
  Audit SEO, read traffic and backlinks, and work with a site's content.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/robot-speed-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/robot-speed-mcp)<br>
  `claude mcp add --transport http robot-speed https://www.robot-speed.com/api/mcp`
- **[Zotero](https://github.com/54yyyu/zotero-mcp)** · Assess · Runs on your computer<br>
  Search and read your Zotero research library. Needs Zotero on your computer.<br>
  [![Flisk Ranker](https://ranker.flisk.si/badge/54yyyu-zotero-mcp.svg?period=weekly&size=small)](https://ranker.flisk.si/p/54yyyu-zotero-mcp)<br>
  `claude mcp add zotero -- uvx zotero-mcp-server serve`

## Other apps

| App | How |
| --- | --- |
| **Claude** | Settings → Connectors → Add custom connector, then paste the address |
| **Codex** | `codex mcp add citable --url https://citable.flisk.si/mcp` |
| **Gemini CLI** | `gemini mcp add --transport http citable https://citable.flisk.si/mcp` |
| **Cursor, VS Code** | The links on each card |

## Before you use a server

A badge next to a server from outside says how well we know it. **Adopt**: we use it. **Trial**: worth a try. **Assess**: new to us, and we are watching it.

A server can see what your agent sends to it, and its answers can steer the agent. Add only servers you trust, and read what a tool wants to do before you allow it. **Read-only** here means that the server marks all its tools as read-only.

## Add a server

One small file, in your browser, and nothing to install: **[add a server](https://github.com/flisk-sh/awesome-mcp-servers/new/main?filename=docs%2Fservers%2Fmy-server.json&value=%7B%0A%20%20%22name%22%3A%20%22My%20Server%22%2C%0A%20%20%22text%22%3A%20%22What%20a%20person%20can%20do%20with%20it%2C%20in%20one%20short%20sentence.%22%2C%0A%20%20%22ask%22%3A%20%22Something%20to%20ask%20your%20agent%22%2C%0A%20%20%22site%22%3A%20%22https%3A%2F%2Fgithub.com%2Fme%2Fmy-server%22%2C%0A%20%20%22group%22%3A%20%22Community%20servers%22%2C%0A%20%20%22access%22%3A%20%22open%22%2C%0A%20%20%22url%22%3A%20%22https%3A%2F%2Fmy-server.example.com%2Fmcp%22%0A%7D%0A)**. After it is merged, the server is here and on [mcps.flisk.si](https://mcps.flisk.si/). [CONTRIBUTING.md](CONTRIBUTING.md) explains each field and what we accept. Your server also gets a card for your own README:

[![Get My Site Found by AI MCP server](https://mcps.flisk.si/card/citable.svg)](https://mcps.flisk.si/#citable)

[MIT](LICENSE)
