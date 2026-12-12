<p align="center"><img src="assets/banner.svg" alt="Hasviel Studio CLI and MCP website security and SEO audit" width="100%"></p>

<p align="center">
  <a href="https://hasvielstudio.site"><img alt="Website" src="https://img.shields.io/badge/website-hasvielstudio.site-166534"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-green"></a>
  <img alt="Node 18+" src="https://img.shields.io/badge/node-%3E%3D18-339933">
  <a href="https://github.com/hasvielsupport-droid/hasviel-studio-cli/releases"><img alt="GitHub release" src="https://img.shields.io/github/v/release/hasvielsupport-droid/hasviel-studio-cli"></a>
  <a href="https://github.com/hasvielsupport-droid/hasviel-studio-cli/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/hasvielsupport-droid/hasviel-studio-cli"></a>
</p>

# Hasviel Studio CLI & MCP — website security, SEO and health audit

**Know your app. Secure your future.**

You built it with AI. Do you know what is inside? Hasviel Studio audits a
live website and explains every problem in plain language: what it is, why
it matters, and exactly how to fix it, with copy-ready fix prompts for your
coding agent. Use it in the **browser**, from your **terminal / CI**, or
inside an **AI coding agent** through MCP.

**In one line:** Hasviel Studio is a website security, SEO and health
audit tool with a browser scanner, a CLI for terminals and CI, and an MCP
server for AI coding agents — findings in plain language, a clear fix for
each problem, and copy-ready master prompts your agent can act on.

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

> Honest status: the public API is switched on by the owner. Until then,
> API calls return `503 public_api_disabled` and keys cannot be created.
> The free browser guest scan works regardless. Nothing here fakes a scan.

```bash
git clone https://github.com/hasvielsupport-droid/hasviel-studio-cli.git
cd hasviel-studio-cli
export HASVIEL_API_KEY=hs_live_...   # Dashboard > Settings > API keys
node bin/hasviel.mjs audit https://your-site.com
```

After npm publication the same command becomes:

```bash
npx hasviel audit https://your-site.com
npm install -g hasviel   # or install once
```

## What you get

Sample findings only — shown for `example.com`, with **no sensitive data**:
no account email, no API key, no scan ID and no private code. The images
show the kind of findings Hasviel reports and how each one can be fixed.

| Free findings | Pro findings |
|---|---|
| <img src="assets/free-findings.svg" alt="Free plan sample findings with score, severity counts and plain-language fixes; master prompts unlock with Pro" width="100%"> | <img src="assets/pro-findings.svg" alt="Pro plan sample findings with full per-engine brief, branded PDF and copy-ready master prompts" width="100%"> |
| Score, severity counts, plain-language findings and fix direction, chart + JSON export. **3 scans per week.** | Full per-engine brief, line-level Coder detail, branded PDF, higher limits, and **copy-ready master prompts**. |

> **Master prompts are a Pro feature.** Free shows what was found and the
> fix direction; to view and copy the master prompts — one combined prompt
> and one per engine for Cursor, Claude Code, Codex or any coding agent —
> you need the **Pro plan**.

- A **score out of 100** and findings grouped by severity.
- **Simplified mode** for founders, **Coder mode** with line-level detail.
- JSON output and CI exit codes, so a high-severity problem fails the build.

## Real numbers, no inflated claims

| | |
|---|---|
| Engines | **9** |
| Check areas | **18** (13 website + 6 code; Old JS Libraries in both) |
| Known problems looked for | **834** known vulnerabilities across 71 old JS libraries |
| Leaked-key patterns hunted | **222** provider patterns (keys always hidden in reports) |
| Lines of your code we run | **0** |

**Website areas:** Network & Headers · TLS Certificate · Email & DNS ·
HTTP Protocol · Exposure Checks (DAST) · Bug Hunter · SEO · Performance ·
Accessibility · API Security · Privacy & Trackers · Subdomain Takeover ·
Old JavaScript Libraries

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

Options: `--profile quick|deep`, `--json`, `--no-wait`,
`--timeout <seconds>`, `--fail-on critical|high|medium|low|none`
(default `high`). Exit codes: `0` passed the gate, `2` findings at or above
the gate, `1` error. GitHub Actions example:
[examples/github-action.yml](examples/github-action.yml).

## MCP for AI coding agents

Four tools: `audit_url`, `get_scan`, `list_scans`, `account`.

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

> Run a deep Hasviel audit, group the fixes by engine, and use the master
> prompt from the report for each group.

## FAQ

**What does Hasviel Studio check?** 9 engines across 18 check areas:
security headers, TLS, email/DNS, exposure, SEO, performance,
accessibility, API security, privacy/trackers, subdomain takeover, old
JavaScript libraries, plus code areas (patterns, secrets, dependencies,
project setup, licences) in the dashboard.

**How do I audit a website from the terminal?** Clone this repo, set
`HASVIEL_API_KEY` from Dashboard → Settings → API Keys, then run
`node bin/hasviel.mjs audit https://your-site.com`. After npm publication:
`npx hasviel audit https://your-site.com`.

**How do AI coding agents use it?** Add the MCP config above; the agent
gets `audit_url`, `get_scan`, `list_scans` and `account` tools and can
audit, fix with the master prompts, and re-audit.

**Is it free?** Free plan: 3 scans per week shared across browser, CLI
and MCP, plus a free guest scan in the browser. Pro adds higher limits,
full per-engine briefs, branded PDF and master prompts.

**Does it run my code?** No — 0 lines of your code are run. Only audit
websites you own or are authorised to test.

**Why did my API call return 503?** The public API is switched on by the
owner (`PUBLIC_API_ENABLED`); until then keys cannot be created and the
API returns `503 public_api_disabled`. The browser guest scan still works.

## Packages

| Package | What it is | Status |
|---|---|---|
| `hasviel` (npm) | CLI + MCP server + API client in one package | **Not published yet** — owner step, see [docs/PUBLISHING.md](docs/PUBLISHING.md). Use the git clone route in [docs/INSTALL.md](docs/INSTALL.md) today |
| GitHub release | Tagged source releases of this repo | [Releases](https://github.com/hasvielsupport-droid/hasviel-studio-cli/releases) |
| WordPress plugin | Scan your own site from wp-admin with an API key | Prepared separately; needs the public API switched on |
| Browser | Free guest scan, nothing to install | Live at [hasvielstudio.site](https://hasvielstudio.site) |

Install guides for every route, plus troubleshooting:
[docs/INSTALL.md](docs/INSTALL.md). Token-saving agent prompt patterns:
[docs/AGENT-PROMPTS.md](docs/AGENT-PROMPTS.md).

## Contributors

Built and maintained by **Hasviel Studio**
([@hasvielsupport-droid](https://github.com/hasvielsupport-droid)).
Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
Please never commit API keys or private service code; this repo holds
only the open clients.

## Plans and quota

Free: **3 scans per week**, one shared pool across browser, CLI and MCP.
Pro: higher limits, full per-engine briefs, branded PDF and master prompts.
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
