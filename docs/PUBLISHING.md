# Publishing (owner checklist)

Status checked 12 Dec 2026: npm package `hasviel` is NOT published yet
(registry returns 404), GitHub release v0.2.0 exists, public API must be
enabled by the owner (`PUBLIC_API_ENABLED=true` in Railway) before keys work.

1. Enable the public API and create a test key in Dashboard > Settings.
2. `npm test && npm pack --dry-run`
3. `npm login` then `npm publish --access public`
   (or run the manual GitHub workflow with an `NPM_TOKEN` secret).
4. Verify: `npx hasviel --help`
5. Update README status table in the same commit.
