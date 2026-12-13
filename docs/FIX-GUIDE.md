# Fix guide — how to fix findings the smart way

A Hasviel report tells you **what** is wrong. This guide tells your
coding agent **how** to fix it without bloating your codebase, breaking
something else, or claiming a fix that was never verified. Paste the
short version below into your agent, or point it at this file.

## The short version (paste this to your agent)

> Fix the Hasviel findings in this order: critical, then high, grouped
> by engine. Before writing any code ask, in order: is this needed at
> all → does the codebase already do it → does the standard library do
> it → does the platform do it natively → does an installed dependency
> do it → is it a one-liner → only then write the minimum new code.
> Never cut validation, error handling, security or accessibility to
> save lines. Change as little as possible, keep the existing design
> and behaviour, run the tests, then re-audit once and show the score
> change. End by listing what you skipped, what you did not check, and
> the remaining risk. Never claim a fix you did not verify.

## 1. Minimal code first (the ladder)

The laziest senior-dev rule: most "fixes" need less code, not more.

1. **Needed at all?** Some findings are fixed by deleting the thing —
   an unused script, a dead endpoint, a tracker nobody reads.
2. **Already in the codebase?** Reuse the helper, component or config
   that exists instead of writing a second one.
3. **Standard library?** Dates, URLs, crypto, escaping — the platform
   already ships tested versions.
4. **Native platform feature?** Browser form validation, CSS instead
   of a JS library, a database constraint instead of app-level checks.
5. **Installed dependency?** Use what is already in the lockfile
   before adding a new package (every new dependency is new attack
   surface and new update debt).
6. **One-liner?** A header, a config flag, an attribute.
7. **Minimum new code.** Only now write code, and write the smallest
   version that passes the tests.

Never traded away for brevity: input validation, error handling,
security checks, accessibility. Small diffs also review faster and
roll back cleanly.

## 2. Production readiness (the 103-point habit)

Before launch — and after any big fix round — walk these areas and
mark each **done (with evidence)**, **gap (say so plainly)** or
**not applicable (say why)**. A ticked box means tested behaviour,
not just a config value.

- **Data:** indexes on real query patterns, no N+1 queries, connection
  pooling, versioned migrations with an undo plan, backups **and a
  tested restore**, transactions around multi-step writes, unique
  constraints and foreign keys in the database (not only in code),
  race conditions handled with locks or atomic updates, pagination,
  UTC storage with local-time display.
- **Reliability:** timeouts on every external call, retries with
  backoff, idempotency keys on payments and scan-creating calls,
  queues for slow work, dead-letter handling, health checks, error
  boundaries, friendly error pages, feature flags and kill switches,
  honest fallbacks when a third party is down, a rollback plan you
  have actually practised.
- **Security:** server-side validation on every route, parameterized
  queries, output escaping, CSRF protection, no wildcard CORS, SSRF
  guards (block private/metadata addresses, re-validate redirects),
  strong password hashing, session expiry, least-privilege scoped API
  keys with expiry and instant revoke, signed webhooks verified
  fail-closed, upload size/type limits, dependency updates on a
  schedule, 2FA where accounts matter.
- **Payments (if you charge):** grant access only from a verified
  webhook, never from a redirect back to your site; handle duplicate
  webhooks as no-ops; failed-payment and refund paths tested;
  receipts and invoices; usage limits enforced in one shared pool so
  no surface becomes a bypass.
- **Privacy and trust:** privacy/terms/refund/cookie pages that match
  real behaviour, cookie consent that actually gates trackers,
  account deletion that deletes, data export, no fake numbers,
  reviews, badges or claims anywhere — if it is not verified, say so.
- **Quality:** tests that run in CI, staging or preview deploys,
  error tracking, structured logs without secrets, uptime monitoring
  with alerts, accessibility (focus states, contrast, keyboard,
  reduced motion), SEO basics (titles, meta, sitemap, robots).
- **AI features (if any):** prompt-injection guards, token/spend caps,
  context trimming, grounded outputs checked against real data,
  a fallback when the model is down, and a report that still works
  without AI.

## 3. Design fixes without the "AI look"

When a finding is visual (accessibility, layout, performance):

- Fix craft, not character: spacing, alignment, type scale, contrast
  and focus states first; keep the site's own identity instead of
  swapping in a generic template look.
- Avoid the usual tells: purple gradients everywhere, glowing gradient
  text, emoji as icons, "New ✨" badges, uneven spacing, invented
  stats and logos.
- Pick one consistent system — a small set of colours, one type scale,
  repeatable spacing — and apply it everywhere rather than polishing
  one page.
- Check the phone layout, keyboard focus and contrast ratios before
  calling it done; a pretty page that fails contrast is still a
  finding.

## 4. Writing fixes in plain, human language

Reports, docs and UI copy should read like a person wrote them:

- Short sentences, concrete words, no filler ("delve", "leverage",
  "in today's fast-paced world"), no rule-of-three padding.
- Names, numbers and dates come from the source — never invent them.
- Say what is true today; do not promise "coming soon" as a feature.
- One simple line for users; keep backend jargon (webhooks, tokens,
  RPC names) out of user-facing copy.

## 5. Working method for agents

- **Spec before code** for anything significant: write what and why,
  the non-negotiable rules, then plan, then build in small steps.
- **One specialist per task:** security, SEO, design, payments and
  performance are different jobs; do them as separate passes with
  separate checks instead of one giant rewrite.
- **Verify before claiming:** read the diff, run the tests, re-audit
  once at the end. "Fixed" means evidence, not intention.
- **Correct, don't rebuild:** keep working features and the existing
  design; fix the finding, not the whole app.
- **End with honesty:** what was skipped, what was not checked, and
  what risk remains.

## Quota reminder

Free: **2 scans in total** (lifetime), one shared pool across browser,
CLI, MCP, API and the WordPress plugin. Pro ($8.99): **200 scans a
month** in total across all surfaces; renewing early starts a fresh
200 straight away. Spend scans on audit → fix → re-audit, not repeats.
