# Install Hasviel Studio CLI & MCP — the easy way

Pick the row that matches you. Every route talks to the same Hasviel
Studio API (`https://hasvielstudio.site/api/v1`) and shares one quota
pool: Free is 2 scans in total across browser, CLI, MCP, API and the
WordPress plugin together. Pro ($8.99) is 200 scans a month in total.

> Honest status: the public API is live. npm is **not published yet**,
> so `npx hasviel` does not work today — use the git route below. The
> WordPress plugin is submitted to WordPress.org and awaiting review,
> not launched yet.

All services, one account and one quota pool: Website Audit, Code Audit
(ZIP upload; GitHub repo connect setup is being finalised), CLI, MCP
Server, API + API Keys, and the WordPress Plugin (submitted, awaiting
review). Guest scan needs no account (1 per 24 hours per IP, nothing
saved). Free report: chart + JSON export. Pro report: full brief,
branded PDF, master prompts. 9 engines / 18 check areas, 834 known
problems, 222 leaked-key patterns, 0 lines of your code run. Reviews
and the blog are on the website.

## 1. Browser (nothing to install)

Open [hasvielstudio.site](https://hasvielstudio.site), paste your URL,
run the free guest scan. Create a free account when you want saved
history and an API key.

## 2. Get your API key (needed for CLI, MCP, CI, WordPress)

1. Sign in at hasvielstudio.site.
2. Account side menu → **API Keys → Create Key**.
3. Copy the key once — it is shown only one time. Store it like a
   password. You can bind it to one site host, set an expiry
   (30/90/365 days or never) and revoke it instantly.
4. Usage, scans left, per-endpoint call counts and expiry notices live
   on the same API Keys page, and you get an email before a key expires
   or quota runs out. Lost the key? Use **Replace Key** — the old key
   stops working immediately.

Never paste the key into chat, code or a public repo. Use an
environment variable:

```bash
export HASVIEL_API_KEY=hs_live_...   # your key, from the API Keys page
```

## 3. Terminal (CLI)

Needs Node 18+. Today, from this repo:

```bash
git clone https://github.com/hasvielsupport-droid/hasviel-studio-cli.git
cd hasviel-studio-cli
export HASVIEL_API_KEY=hs_live_...
node bin/hasviel.mjs audit https://your-site.com
```

After npm publication (owner step, see PUBLISHING.md) the same thing is:

```bash
npx hasviel audit https://your-site.com     # no install
npm install -g hasviel                      # or install once
hasviel audit https://your-site.com
```

Useful commands: `hasviel account` (quota + key), `hasviel scans`,
`hasviel scan <id>`, `--json` for machines, `--fail-on high` for CI
(exit 0 pass, 2 findings at/above gate, 1 error).

## 4. AI coding agent (MCP)

Add this to your MCP client config (Cursor, Claude Code, Codex, …),
with the real path to your clone:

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

Restart the agent, then just ask: “Audit https://your-site.com with
Hasviel Studio, fix critical and high findings first, re-run and show
me the score change.” Tools: `audit_url`, `get_scan`, `list_scans`,
`account`. Token-saving prompt patterns: [AGENT-PROMPTS.md](AGENT-PROMPTS.md).

## 5. CI (GitHub Actions)

Copy [../examples/github-action.yml](../examples/github-action.yml) and
add `HASVIEL_API_KEY` as a repository secret. A high-severity finding
fails the build — no dashboard visit needed.

## Troubleshooting

| Symptom | Meaning | Fix |
|---|---|---|
| `503` | Service temporarily unavailable | Try again later; the browser guest scan is a fallback |
| `401` | Key missing, wrong, expired or revoked | Create or replace the key on the API Keys page, update the env var |
| Quota error | Free 2 scans used up, or Pro 200/month used up | Upgrade to Pro, or renew early for a fresh 200 |
| Key works for one site only | Key is bound to that host | Use it for that site, or create an unbound key |
