# Changelog

## 0.2.2 (unreleased — prepared locally, release pending owner)
- Full Services table in README (Website Audit, Code Audit ZIP, GitHub
  repo connect, CLI, MCP, API + API Keys, WordPress Plugin, guest scan,
  Free chart+JSON, Pro brief+PDF+master prompts, reviews, blog) with
  honest status each; same list in llms.txt, INSTALL and AGENT-PROMPTS.
- New docs/FIX-GUIDE.md: how to fix findings the smart way — minimal-code
  ladder, 103-point production-readiness habit, design-without-AI-look and
  plain-language copy rules, agent working method. Linked from README,
  AGENT-PROMPTS and llms.txt; included in the npm tarball.
- Honest-status copy updated to match the live site: public API is live,
  keys live on the account API Keys page (not Settings), WordPress plugin
  submitted to WordPress.org awaiting review (not launched), GitHub repo
  connect setup being finalised, Safepay sandbox proven with production
  onboarding in progress. npm still not published.
- Quota copy verified everywhere: Free 2 scans in total (lifetime, one
  shared pool), Pro $8.99 = 200 scans a month, renewing early gives a
  fresh 200. No weekly limits anywhere.

## 0.2.1 (unreleased — prepared locally, release pending owner)
- Plans copy updated everywhere (README, INSTALL, AGENT-PROMPTS, llms.txt):
  Free is 2 scans in total across browser, CLI, MCP, API and the WordPress
  plugin; Pro ($8.99) is 200 scans a month in total. The old weekly free
  limit no longer exists.
- Security: `HASVIEL_API_BASE` is validated before the API key is used — plain
  `http://` (except localhost/127.0.0.1/::1 for local development and tests),
  URLs with embedded credentials, and private/reserved IP addresses are
  refused, so the key is never sent over HTTP or to an internal address.
  Audit URLs with embedded credentials or private/local addresses are also
  rejected up front.
- CLI: extra positional arguments are now an error instead of being ignored.
- MCP: `initialize` negotiates `protocolVersion` (echoes a supported version,
  otherwise answers with the newest supported one); `list_scans` `limit` is
  validated and clamped to 1–100; requests are handled concurrently so a
  long `audit_url` no longer blocks `ping`/`tools/list`.
- Packaging: added `.gitignore`; the npm tarball now includes every file the
  README links to (`docs/PUBLISHING.md`, `examples/github-action.yml`,
  `CONTRIBUTING.md`, `SECURITY.md`) and no longer ships the unused
  `logo.png` (~240 KB smaller).

## 0.2.0
- Real API client, CLI audit/account/scans commands, MCP tools, tests.
- GitHub release published. npm publication is still pending owner action.
