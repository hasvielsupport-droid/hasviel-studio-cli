<p align="center"><img src="assets/banner.svg" alt="Hasviel Studio CLI and MCP website security, SEO, JavaScript and Design Quality audit" width="100%"></p>

<p align="center">
  <a href="https://hasvielstudio.site"><img alt="Website" src="https://img.shields.io/badge/website-hasvielstudio.site-166534"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-green"></a>
  <img alt="Node 18+" src="https://img.shields.io/badge/node-%3E%3D18-339933">
  <a href="https://github.com/hasvielsupport-droid/hasviel-studio-cli/releases"><img alt="GitHub release" src="https://img.shields.io/github/v/release/hasvielsupport-droid/hasviel-studio-cli"></a>
  <a href="https://github.com/hasvielsupport-droid/hasviel-studio-cli/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/hasvielsupport-droid/hasviel-studio-cli"></a>
</p>

# Hasviel Studio CLI & MCP — website security, SEO, JavaScript and Design Quality audit

**Know your app. Secure your future.**

You built it with AI. Do you know what is inside? Hasviel Studio audits a
live website — security, an SEO check, a page score out of 100, a
JavaScript check (old libraries and known problems) and Design Quality —
and explains every problem in plain language: what it is, why it matters,
and exactly how to fix it, with copy-ready fix prompts for your coding
agent. Use it in the **browser**, from your **terminal / CI**, or inside
an **AI coding agent** through MCP.

**In one line:** Hasviel Studio is a website security, SEO, JavaScript
and Design Quality audit tool — **11 engines, 19 check areas, 15
copy-ready fix prompts (Pro)** — with a browser scanner, a CLI for
terminals and CI, and an MCP server for AI coding agents: findings in
plain language and a clear fix for each problem.

**Use it when you ask:** "Is my website secure?", "Why is my SEO score
low?", "Check my site's health before launch", "Audit this URL from my
terminal", or "Let my coding agent audit and fix my website."

<p align="center"><img src="assets/how-it-works.svg" alt="Browser, CLI, MCP agent and report workflows" width="100%"></p>

## Quick start

| Where | How | Status |
|---|---|---|
| Browser | Free guest scan at [hasvielstudio.site](https://hasvielstudio.site) | Live |
| Terminal | `git clone` below, then `node bin/hasviel.mjs audit <url>` | Live in this repo |
| npm / npx | `npx hasviel audit <url>` | **Not published yet** — owner step, see [docs/PUBLISHING.md](docs/PUBLISHING.md) |
| AI agent (MCP) | Add the config below to your MCP client | Live in this repo |

> Honest status: the public API is live — create a key on the **API Keys**
> page in your account (side menu → API Keys) and the same key works in
> the CLI, MCP, API and WordPress plugin. The free browser guest scan
> works without an account. Nothing here fakes a scan.

```bash
git clone https://github.com/hasvielsupport-droid/hasviel-studio-cli.git
cd hasviel-studio-cli
export HASVIEL_API_KEY=hs_live_...   # account side menu > API Keys
node bin/hasviel.mjs audit https://your-site.com
```

After npm publication the same command becomes:

```bash
npx hasviel audit https://your-site.com
npm install -g hasviel   # or install once
```

## Services — everything Hasviel Studio provides

| Service | What it does | Status |
|---|---|---|
| Website Audit | Live-site audit: security, SEO check, page score, JavaScript check, Design Quality, performance, accessibility, privacy | Live |
| Code Audit (ZIP) | Upload a project ZIP for code patterns, secrets, dependencies, licences | Live |
| GitHub repo connect | Read-only GitHub App repo audits (list, sync, scan) | Live — ZIP route also works |
| CLI | Terminal / CI audits with JSON output and exit-code gates | Live in this repo (npm not published yet) |
| MCP Server | `audit_url`, `get_scan`, `list_scans`, `account` tools for AI coding agents | Live in this repo |
| API + API Keys | One key for CLI, MCP, API and plugin; scopes, expiry, site-binding, rotate/revoke, per-endpoint call counts | Live |
| WordPress Plugin | Scan your own site from wp-admin with your API key | Submitted to WordPress.org, awaiting review — not launched |
| Guest scan | No account, nothing saved, 1 scan per 24 hours per IP | Live |
| Free report | Score, severity chart, plain-language findings, JSON export | Live — 2 scans in total |
| Pro report | Full per-engine brief, line-level Coder detail, branded PDF, 15 copy-ready fix prompts | Pro $8.99, 200 scans/month; live payment/checkout not open yet |
| Reviews | Real user reviews on the site, published directly | Live |
| Blog | 56 free guides on security, SEO and fixing audit findings | Live |

Under the hood: **11 engines (10 audit engines scoring 19 check areas +
the Master Prompt Engine behind the 15 copy-ready fix prompts)**,
**834** known problems across 71 old JS libraries, **222** leaked-key
patterns, and **0 lines of your code run**. One shared quota pool
everywhere: Free **2 scans in total** (lifetime), Pro **$8.99 = 200
scans a month** — renewing early gives a fresh 200 straight away.

> **Honest scope:** the SEO check, page score, JavaScript check and
> Design Quality check run in the **website scan on Hasviel Studio's
> servers**. The CLI and MCP server in this repo run **no local checks**
> — they start that same scan through the API and return the page score,
> the engine scores the API gives your plan, finding counts and top
> fixes (full JSON with `--json`). The full per-engine brief, branded
> PDF and the 15 fix prompts live in the report (Pro).

## What you get

Sample findings only — shown for `example.com`, with **no sensitive data**:
no account email, no API key, no scan ID and no private code. The images
show the kind of findings Hasviel reports and how each one can be fixed.

| Free findings | Pro findings |
|---|---|
| <img src="assets/free-findings.svg" alt="Free plan sample findings with score, severity counts and plain-language fixes; 15 fix prompts unlock with Pro" width="100%"> | <img src="assets/pro-findings.svg" alt="Pro plan sample findings with full per-engine brief, branded PDF and 15 copy-ready fix prompts" width="100%"> |
| Page score, severity counts, plain-language findings and fix direction, chart + JSON export. **2 scans in total, free.** | Full per-engine brief, line-level Coder detail, branded PDF, **200 scans a month**, and **15 copy-ready fix prompts**. |

> **The 15 fix prompts are a Pro feature.** Free shows what was found and
> the fix direction; to view and copy the 15 copy-ready specialist
> prompts for Cursor, Claude Code, Codex or any coding agent, you need
> the **Pro plan**.

- A **page score out of 100**, per-engine scores (SEO, Design Quality,
  JavaScript and the rest) and findings grouped by severity.
- **Simplified mode** for founders, **Coder mode** with line-level detail.
- JSON output and CI exit codes, so a high-severity problem fails the build.

## Real numbers, no inflated claims

| | |
|---|---|
| Engines | **11** (10 audit + Master Prompt Engine) |
| Check areas | **19** (14 website + 6 code; Old JavaScript Libraries in both) |
| Copy-ready fix prompts | **15** (Pro) |
| Blog guides | **56** |
| Known problems looked for | **834** known vulnerabilities across 71 old JS libraries |
| Leaked-key patterns hunted | **222** provider patterns (keys always hidden in reports) |
| Lines of your code we run | **0** |

**Website areas:** Network & Headers · TLS Certificate · Email & DNS ·
HTTP Protocol · Exposure Checks (DAST) · Bug Hunter · SEO · Performance ·
Accessibility · API Security · Privacy & Trackers · Subdomain Takeover ·
Old JavaScript Libraries · Design Quality

**Code areas (dashboard ZIP / GitHub):** Code Patterns (SAST) · Secrets in
Code · Dependencies · Project Setup & Files · Library Licences · Old
JavaScript Libraries

## CLI

```bash
hasviel audit https://example.com                  # wait for result
hasviel audit https://example.com --profile deep --json
hasviel audit https://example.com --no-wait        # start, check later
hasviel scan <scan-id>
hasviel account                                    # quota + key details
hasviel scans --limit 20
```

The CLI starts the website scan via the API (it runs no local SEO,
JavaScript or Design Quality check itself) and prints the page score,
engine scores returned for your plan, and top fixes; `--json` gives the
full API result.

Options: `--profile quick|deep`, `--json`, `--no-wait`,
`--timeout <seconds>`, `--fail-on critical|high|medium|low|none`
(default `high`). Exit codes: `0` passed the gate, `2` findings at or above
the gate, `1` error. GitHub Actions example:
[examples/github-action.yml](examples/github-action.yml).

## MCP for AI coding agents

Four tools: `audit_url`, `get_scan`, `list_scans`, `account`. Like the
CLI, the MCP server runs no local checks — `audit_url` starts the website
scan (SEO, page score, JavaScript, Design Quality and the rest) through
the API and returns its result to your agent.

```json
{
  "mcpServers": {
    "hasviel-studio": {
      "command": "node",
      "args": ["/path/to/hasviel-studio-cli/mcp/server.mjs"],
      "env": { "HASVIEL_API_KEY": "hs_live_..." }
    }
  }
}
```

Then tell your agent:

> Audit https://example.com with Hasviel Studio. Fix the critical and high
> findings first, re-run the audit, and show me the score change.

> Run a deep Hasviel audit, group the fixes by engine, and use the fix
> prompts from the report for each group.

## FAQ

**What does Hasviel Studio check?** 11 engines — 10 audit engines across
19 check areas, plus the Master Prompt Engine behind the 15 copy-ready
fix prompts (Pro): security headers, TLS, email/DNS, exposure, an SEO
check, a page score, performance, accessibility, API security,
privacy/trackers, subdomain takeover, a JavaScript check (old libraries
and known problems) and Design Quality, plus code areas (patterns,
secrets, dependencies, project setup, licences) in the dashboard.

**Does the CLI/MCP check design or JavaScript locally?** No. Design
Quality, the SEO check, the page score and the JavaScript check are part
of the website scan that runs on Hasviel Studio's servers. The CLI and
MCP server start that scan through the API and show the scores and top
fixes it returns; the full per-engine brief and 15 fix prompts are in
the report (Pro).

**How do I audit a website from the terminal?** Clone this repo, set
`HASVIEL_API_KEY` from the API Keys page in your account, then run
`node bin/hasviel.mjs audit https://your-site.com`. After npm publication:
`npx hasviel audit https://your-site.com`.

**How do AI coding agents use it?** Add the MCP config above; the agent
gets `audit_url`, `get_scan`, `list_scans` and `account` tools and can
audit, fix with the report's fix prompts, and re-audit.

**Is it free?** Free plan: 2 scans in total, one shared pool across
browser, CLI, MCP, API and the WordPress plugin, plus a free guest
scan in the browser. After that, Pro ($8.99) gives 200 scans a month
and adds full per-engine briefs, branded PDF and 15 copy-ready fix
prompts.

**Does it run my code?** No — 0 lines of your code are run. Only audit
websites you own or are authorised to test.

**Where do I get a key?** Sign in, open **API Keys** in the account
side menu, and create one. The key is shown once; only its hash is
stored. You can replace (rotate) it if you lose it — the old key stops
working immediately — set an expiry, bind it to one site, and see
per-endpoint call counts and quota use on the same page.

## Packages

| Package | What it is | Status |
|---|---|---|
| `hasviel` (npm) | CLI + MCP server + API client in one package | **Not published yet** — owner step, see [docs/PUBLISHING.md](docs/PUBLISHING.md). Use the git clone route in [docs/INSTALL.md](docs/INSTALL.md) today |
| GitHub release | Tagged source releases of this repo | [Releases](https://github.com/hasvielsupport-droid/hasviel-studio-cli/releases) |
| WordPress plugin | Scan your own site from wp-admin with an API key | Submitted to WordPress.org, awaiting review — not launched yet |
| Browser | Free guest scan, nothing to install | Live at [hasvielstudio.site](https://hasvielstudio.site) |

Install guides for every route, plus troubleshooting:
[docs/INSTALL.md](docs/INSTALL.md). Token-saving agent prompt patterns:
[docs/AGENT-PROMPTS.md](docs/AGENT-PROMPTS.md). How to fix findings the
smart way — minimal code, production-readiness, design and copy rules:
[docs/FIX-GUIDE.md](docs/FIX-GUIDE.md).

Also in the dashboard: connect a **GitHub repository** for code audits
(read-only GitHub App — list, sync and scan; the ZIP upload route also
works), the **Services** menu (Website Audit, Code Audit, CLI, MCP
Server, WordPress Plugin) and **58 blog guides**. Live payment/checkout
for Pro is not open yet.

## Contributors

Built and maintained by **Hasviel Studio**
([@hasvielsupport-droid](https://github.com/hasvielsupport-droid)).
Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
Please never commit API keys or private service code; this repo holds
only the open clients.

## Plans and quota

Free: **2 scans in total** (lifetime), one shared pool across browser,
CLI, MCP, API and the WordPress plugin. After that, a paid plan is
required — there is no weekly reset.
Pro ($8.99): **200 scans per month** in total across all surfaces,
resetting each month (renewing early gives a fresh 200 straight away),
full per-engine briefs, branded PDF and 15 copy-ready fix prompts.
See [hasvielstudio.site](https://hasvielstudio.site).

## Safety and security

- This repo contains **only the open clients**: CLI, MCP server, shared API
  client and tests. No scanner, no private service code, no credentials.
- Your key is read only from `HASVIEL_API_KEY`, never printed or logged.
  Keys are scoped (`scans:create/read`, `account:read`), can be bound to one
  site host, expire, and can be revoked instantly. See [SECURITY.md](SECURITY.md).
- Only audit websites you own or are authorised to test.

## Development

```bash
npm test              # mock API, no key or network needed
npm pack --dry-run    # check exactly what would publish
```

Layout: `bin/` CLI · `mcp/` MCP server · `lib/` API client · `test/` tests ·
`assets/` README images · `examples/` CI example · `docs/` publishing guide.

## License

Client code is **MIT** — use, copy, modify and sell it, keeping the copyright
notice; no warranty. The Hasviel Studio service itself is proprietary and API
use follows the terms at [hasvielstudio.site](https://hasvielstudio.site).
