# Hasviel Studio

![Hasviel Studio tree logo](logo.png)

**Know your app. Secure your future.**

Hasviel Studio checks websites and apps for security, SEO and health problems
and explains every finding in plain language, with a clear fix for each one.

- Website: https://hasvielstudio.site
- Free guest scan, no account needed
- 18 check areas: security headers, leaked keys, old libraries, SEO,
  email/DNS, privacy trackers and more

## CLI

```bash
npx hasviel audit https://example.com
```

This opens the free scan for that address on hasvielstudio.site.
A full API with keys is planned; until then the CLI is an honest launcher,
not a fake local scanner.

## MCP

An MCP server stub lives in [`mcp/`](mcp/). It exposes one tool,
`audit_url`, which returns the scan link for a URL. It will call the
public API once API keys launch.

## License

MIT — see [LICENSE](LICENSE). The Hasviel Studio service itself is
proprietary; this repository only contains the open CLI/MCP clients.
