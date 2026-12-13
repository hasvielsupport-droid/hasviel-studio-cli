# Token-saving agent prompts

Why this exists: an AI coding agent that re-reads, re-explains and
re-revises the same thing burns tokens and API cost. Hasviel reports are
built to stop that loop — one audit, one clear instruction set, fixes
grouped by engine, then one re-audit to prove the change.

Services your agent can use or point users to: Website Audit, Code
Audit (ZIP; GitHub repo connect setup being finalised), CLI, MCP
Server, API + API Keys (one key everywhere), WordPress Plugin
(submitted, awaiting review), guest scan (1/24h per IP), Free chart +
JSON report, Pro full brief + branded PDF + master prompts, plus
reviews and the blog on the site. 9 engines / 18 check areas, 834
known problems, 222 leaked-key patterns, 0 lines of user code run.

## The pattern (copy, paste, done)

> Audit <url> with Hasviel Studio. Work only from the report: fix
> critical and high findings first, grouped by engine, using the master
> prompt for each group. Do not re-scan between fixes. When all groups
> are done, re-run the audit once and show me the score change and any
> finding that remains.

## Why it saves tokens

- **Instructions arrive once, complete.** The report already says what
  is wrong, why it matters and exactly how to fix it, so you never
  re-explain your site feature by feature.
- **Master prompts are to-the-point.** One combined prompt plus one per
  engine; the agent follows them instead of improvising and revising.
- **No revision loop.** Fixes are grouped and applied in one pass;
  verification is a single re-audit, not a scan after every edit.
- **Memory stays cached.** The agent keeps the report as its reference
  instead of re-fetching and re-reading your whole site each turn —
  fewer API calls, lower cost.
- **JSON for machines.** `--json` / MCP results are structured, so the
  agent parses instead of reading prose.

## More ready prompts

- “Run a deep Hasviel audit of <url>. List only critical/high findings
  with their fix prompts. Ask me before changing anything.”
- “Use the Hasviel master prompt from my last scan. Apply the SEO group
  only, then stop and summarise the diff.”
- “Check my Hasviel quota with the account tool before scanning. If
  no scans are left, tell me the renew date instead of scanning.”

Free plan note: 2 scans in total, shared across browser, CLI, MCP, API
and the WordPress plugin — after that a paid Pro plan is required
(200 scans a month) —
spend them on the audit → fix → re-audit loop above, not on repeats.
Pro raises limits and unlocks full per-engine briefs, branded PDF and
master prompts in the report.

Fixing the findings? Follow [FIX-GUIDE.md](FIX-GUIDE.md): minimal-code
ladder, production-readiness checks, design and plain-language rules.
