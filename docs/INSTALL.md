# Install Hasviel Studio CLI & MCP — the easy way

Pick the row that matches you. Every route talks to the same Hasviel
Studio API (`https://hasvielstudio.site/api/v1`) and shares one quota
pool: Free is 3 scans per week across browser, CLI and MCP together.

> Honest status: the public API is switched on by the owner. Until then
> API calls return `503 public_api_disabled` and keys cannot be created.
> The free browser guest scan works regardless. npm is **not published
> yet**, so `npx hasviel` does not work today — use the git route below.

## 1. Browser (nothing to install)

Open [hasvielstudio.site](https://hasvielstudio.site), paste your URL,
run the free guest scan. Create a free account when you want saved
history and an API key.

## 2. Get your API key (needed for CLI, MCP, CI, WordPress)

1. Sign in at hasvielstudio.site.
2. Dashboard → **Settings → API Keys → Create Key**.
3. Copy the key once — it is shown only one time. Store it like a
   password. You can bind it to one site host, set an expiry
   (30/90/365 days or never) and revoke it instantly.
4. Usage, scans left and expiry notices live in the same Settings
   section, and you get an email before a key expires or quota runs out.

Never paste the key into chat, code or a public repo. Use an
environment variable:

```bash
export HASVIEL_API_KEY=hs_live_...   # your key, from Settings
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
| `503 public_api_disabled` | Owner has not switched the API on yet | Use the browser guest scan; try again later |
| `401` | Key missing, wrong, expired or revoked | Create a fresh key in Settings, update the env var |
| Quota error | Free 3 scans/week used up | Wait for the renew date in Settings, or upgrade to Pro |
| Key works for one site only | Key is bound to that host | Use it for that site, or create an unbound key |
