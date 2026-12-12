# Hasviel Studio — CLI & MCP

![Hasviel Studio tree logo](logo.png)

**Know your app. Secure your future.**

Hasviel Studio audits websites and apps for security, SEO and health
problems and explains every finding in plain language, with a clear fix for
each one. This repository contains the open-source clients for it:

- a **CLI** (`hasviel`) for your terminal and CI pipelines, and
- an **MCP server** so AI coding tools can run audits for you.

Both talk to the Hasviel Studio API at
[hasvielstudio.site](https://hasvielstudio.site). They contain no scanner
of their own and never invent results — every score and finding comes from
the service. Only audit websites you own or are authorised to test.

## What gets checked

The service runs **9 engines** covering **18 check areas** — 13 for a live
website and 6 for your code, with Old JS Libraries counted in both, which
is why 13 + 6 = 18 unique areas. Areas are not engines.

**Website (13):** Network & Headers · TLS Certificate · Email & DNS ·
HTTP Protocol · Exposure Checks (DAST) · Bug Hunter · SEO · Performance ·
Accessibility · API Security · Privacy & Trackers · Subdomain Takeover ·
Old JavaScript Libraries

**Code (6):** Code Patterns (SAST) · Secrets in Code · Dependencies ·
Project Setup & Files · Library Licences · Old JavaScript Libraries

The CLI and MCP server audit a live website URL. Code scans (ZIP / GitHub)
run in the web dashboard.

## Plans and quota

- **Free:** 3 scans per week. CLI/MCP scans draw from the same weekly pool
  as dashboard scans — there is no separate API allowance.
- **Pro:** higher limits and the full report (per-engine briefs, branded
  PDF, copy-paste fix prompts). See pricing on
  [hasvielstudio.site](https://hasvielstudio.site).
- No account at all? A free guest scan runs in your browser at
  [hasvielstudio.site](https://hasvielstudio.site).

## Status — please read before installing

Honest state of this package today:

- The **npm package is not published yet**, and there are **no GitHub
  releases yet**. `npx hasviel` will not work until the owner publishes.
- The public API is being switched on by the owner. Until it is enabled,
  API calls return `503 public_api_disabled`, and API keys cannot be
  created yet. The free guest scan on the website works regardless.
- **Install today** by cloning this repo (Node.js 18 or newer):

```bash
git clone https://github.com/hasvielsupport-droid/hasviel-studio-cli.git
cd hasviel-studio-cli
node bin/hasviel.mjs --help
```

## Getting an API key

Once the owner enables the public API:

1. Create a free account at [hasvielstudio.site](https://hasvielstudio.site).
2. Open **Dashboard > Settings > API keys** and create a key. Keys look
   like `hs_live_...` and can be bound to one site host.
3. Put the key in your environment — never in code or git:

```bash
export HASVIEL_API_KEY=hs_live_...
```

Optional: `HASVIEL_API_BASE` overrides the API base URL
(default `https://hasvielstudio.site/api/v1`).

Without a key the CLI refuses to pretend: it prints these instructions and
the free guest-scan link, and exits with code 1.

## CLI usage

```bash
# Audit a site and wait for the result (plain-language summary)
node bin/hasviel.mjs audit https://example.com

# Deep profile, machine-readable output for scripts
node bin/hasviel.mjs audit https://example.com --profile deep --json

# Start a scan without waiting, then check it later
node bin/hasviel.mjs audit https://example.com --no-wait
node bin/hasviel.mjs scan <scan-id>

# Account, quota and key details; recent scans
node bin/hasviel.mjs account
node bin/hasviel.mjs scans --limit 20
```

`audit` options: `--profile quick|deep`, `--json`, `--no-wait`,
`--timeout <seconds>` (default 300), and
`--fail-on critical|high|medium|low|none` (default `high`).

Example output:

```
Scan scan_1 — https://example.com/
Status: completed (quick profile)
Score: 72/100 — Medium risk
Findings: 4 total (0 critical, 1 high, 2 medium, 0 low, 1 info)

Top fixes:
- [high] Missing security header
  A protective header is missing.
  Fix: Add the header.

Full report: https://hasvielstudio.site/report/scan_1
```

### Exit codes (CI-friendly)

| Code | Meaning |
| ---- | ------- |
| 0 | Scan completed and passed the `--fail-on` gate |
| 2 | Findings at or above the `--fail-on` severity (default: high) |
| 1 | Error — no key, bad URL, API error, timeout, or failed scan |

So a CI step fails the build when a high or critical problem appears, and
`--fail-on none` turns the gate off.

## MCP usage

The MCP server speaks JSON-RPC over stdio and exposes four tools:
`audit_url` (`url`, optional `profile` — creates a scan and waits),
`get_scan` (`id`), `list_scans` (optional `limit`), and `account`.

Add it to your MCP client config (adjust the path to your clone):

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

Then ask your AI tool something like: *"Audit https://example.com with
Hasviel Studio and fix the top issues."*

## Security

- The key is read **only** from the `HASVIEL_API_KEY` environment variable.
  It is never printed, logged, or included in error messages.
- Treat the key like a password. If it leaks, revoke it in
  **Dashboard > Settings > API keys** and create a new one. Keys can be
  bound to a single site host, which limits the damage if one escapes.
- In CI, store the key in your CI provider's secret store, not in the repo.
- Only scan sites you own or have permission to test. Starting a scan
  confirms that authorisation.

## Development

```bash
npm test   # node --test, against a local mock API — no key or network needed
```

Layout: `lib/client.mjs` (shared API client), `bin/hasviel.mjs` (CLI),
`mcp/server.mjs` (MCP server), `test/` (tests).

## Release preparation (owner — not done yet)

These steps are **not done**; they are listed so the owner can do them
when ready:

1. Enable the public API on the service (`PUBLIC_API_ENABLED`) and confirm
   key creation works in Dashboard > Settings > API keys.
2. Run `npm test`, bump the version in `package.json`, and check the
   package contents with `npm pack --dry-run`.
3. Publish to npm: `npm publish` (needs an npm account; the package name
   is `hasviel`). Only after this does `npx hasviel` work.
4. Tag the release and create a GitHub release, e.g.
   `git tag v0.2.0 && git push origin v0.2.0`, then publish the release
   notes on GitHub. Only after this do GitHub releases exist.
5. Update the Status section above once 3 and 4 are real.

## License

This repository's CLI/MCP code is **MIT licensed** — see [LICENSE](LICENSE).
In plain words: anyone may use, copy, modify, merge, publish, distribute,
sublicense and even sell copies of this client code, as long as the
copyright and permission notice stay in the copies. It comes with **no
warranty** of any kind.

That license covers only this client code. The Hasviel Studio **service**
itself is proprietary, and using the API is subject to the terms on
[hasvielstudio.site](https://hasvielstudio.site). A later version of this
client could be offered under different terms, but copies already released
under MIT stay MIT.
