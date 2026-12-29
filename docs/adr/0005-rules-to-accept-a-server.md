# 0005. Rules to accept or refuse a server from outside

Status: Accepted (2026-12-29)

## Context

The list is three days old and people from outside send new servers every day. CONTRIBUTING.md had four short lines about what we accept, so each
pull request was a new discussion. The check sees if a file is right and if a server on the internet answers. It does not start a local one, and it cannot see who is behind it or what
it is for ([ADR 0001](0001-one-file-for-each-server.md)).

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. The scores are our judgement.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. Numbered rules, and three answers: merge, ask, close** | 8 | 6 | 8 | **384** | A review is a list to go through, and a refusal names its rule |
| B. Accept everything that answers | 3 | 6 | 10 | 180 | No work, but it is a second registry, and our name is next to anything |
| C. Only servers that we use | 6 | 6 | 5 | 180 | Very short and safe. Good new servers have no way in |

## Decision

- **Option A.** The rules are in [CONTRIBUTING.md](../../CONTRIBUTING.md#what-we-accept), and only there. 1 to 9 must be true (9 is only for health content). N1 to N7 are a no.
- **What the list is for:** a person adds a server in one line, gets a result in the first minute, and knows who receives what the agent sends.
- New, small, paid or closed source is not a reason to refuse. The badge says how well we know a server
  ([ADR 0004](0004-a-badge-says-how-well-we-know-a-server.md)).
- Rules 5 and 7 and the N rules follow the same direction as
  [Anthropic's directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy). Ours are looser: that policy
  also refuses paid places and servers that make pictures or video.

## Consequences

- A person still reads the page of each new server. The rules make that a few minutes, not a discussion.
- Servers that were merged before this were not checked against the rules. Some may need a change.
- Rule 9 came after the first day: a health server was merged and taken out again (#13, #48), because nobody was named who had checked its medical content.
- If the same question comes back twice and no rule answers it, we add or change a rule here.
