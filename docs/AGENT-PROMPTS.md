# Token-saving agent prompts

Why this exists: an AI coding agent that re-reads, re-explains and
re-revises the same thing burns tokens and API cost. Hasviel reports are
built to stop that loop — one audit, one clear instruction set, fixes
grouped by engine, then one re-audit to prove the change.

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
  fewer than 1 scan is left this week, tell me the renew date instead
  of scanning.”

Free plan note: 3 scans per week, shared across browser, CLI and MCP —
spend them on the audit → fix → re-audit loop above, not on repeats.
Pro raises limits and unlocks full per-engine briefs, branded PDF and
master prompts in the report.
