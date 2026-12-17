// Shared Hasviel Studio API client for the CLI and the MCP server.
// The API key is read from the environment and is never logged.
import { randomUUID } from "node:crypto";

export const VERSION = "0.3.0";
export const DEFAULT_BASE = "https://hasvielstudio.site/api/v1";
export const GUEST_SCAN_URL = "https://hasvielstudio.site/";
export const TERMINAL_STATUSES = new Set(["completed", "failed", "error", "cancelled", "canceled"]);

export class HasvielError extends Error {
  constructor(message, { code = "error", status = null, retryAfterSeconds = null } = {}) {
    super(message);
    this.name = "HasvielError";
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export const NO_KEY_MESSAGE =
  "No API key found. No scan was run.\n" +
  "1. Sign in at https://hasvielstudio.site and open the API Keys page in your account to create a key.\n" +
  "2. Set it in your environment:  export HASVIEL_API_KEY=hs_live_...\n" +
  `Or run a free guest scan in your browser, no account needed: ${GUEST_SCAN_URL}`;

export function normalizeUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) throw new HasvielError("A URL is required, e.g. hasviel audit https://example.com", { code: "invalid_url" });
  let url;
  try { url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw); }
  catch { throw new HasvielError(`That does not look like a valid URL: ${raw}`, { code: "invalid_url" }); }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new HasvielError(`That does not look like a valid website URL: ${raw}`, { code: "invalid_url" });
  }
  if (url.username || url.password) {
    throw new HasvielError("URLs with embedded credentials (user:pass@) cannot be audited. Remove the credentials and try again.", { code: "invalid_url" });
  }
  if (isPrivateOrReservedHost(url.hostname)) {
    throw new HasvielError(`That URL points at a private/local address (${url.hostname}), which the hosted scanner cannot audit. Use the site's public URL.`, { code: "invalid_url" });
  }
  if (!url.hostname.includes(".")) {
    throw new HasvielError(`That does not look like a valid website URL: ${raw}`, { code: "invalid_url" });
  }
  return url.href;
}

// --- API base / URL safety guards -------------------------------------------
// The API key must only ever travel over HTTPS to a public host. The single
// exception is loopback (localhost / 127.0.0.0/8 / ::1), which never leaves
// the machine and is needed for local development and the test suite's mock
// API. Credentials in the URL and private/reserved IP literals are refused
// outright, so a mistyped or attacker-supplied HASVIEL_API_BASE cannot make
// the CLI/MCP hand the key to an internal service or a plain-HTTP endpoint.
function ipv4Parts(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  return m ? m.slice(1).map(Number) : null;
}
function isLoopbackHost(host) {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h === "::1") return true;
  const p = ipv4Parts(h);
  return Boolean(p && p[0] === 127);
}
function isPrivateOrReservedHost(host) {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return true;
  const p = ipv4Parts(h);
  if (p) {
    const [a, b] = p;
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) || a >= 240;
  }
  if (h.includes(":")) { // IPv6 literal (URL parser has normalised it)
    if (h === "::1" || h === "::") return true;
    if (/^f[cd]/.test(h) || /^fe[89ab]/.test(h)) return true; // unique-local / link-local
    const mapped = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(h); // IPv4-mapped
    if (mapped) {
      const hi = parseInt(mapped[1], 16), lo = parseInt(mapped[2], 16);
      return isPrivateOrReservedHost(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
  }
  return false;
}

export function validateApiBase(base) {
  let url;
  try { url = new URL(String(base)); }
  catch { throw new HasvielError(`HASVIEL_API_BASE is not a valid URL: ${base}`, { code: "invalid_api_base" }); }
  if (url.username || url.password) {
    throw new HasvielError("HASVIEL_API_BASE must not contain credentials (user:pass@). The API key was not sent.", { code: "invalid_api_base" });
  }
  if (!["https:", "http:"].includes(url.protocol)) {
    throw new HasvielError(`HASVIEL_API_BASE must be an https:// URL, got: ${url.protocol}//… The API key was not sent.`, { code: "invalid_api_base" });
  }
  const loopback = isLoopbackHost(url.hostname);
  if (!loopback && isPrivateOrReservedHost(url.hostname)) {
    throw new HasvielError(`HASVIEL_API_BASE points at a private/reserved address (${url.hostname}). Refusing to send the API key there.`, { code: "invalid_api_base" });
  }
  if (url.protocol === "http:" && !loopback) {
    throw new HasvielError(
      "HASVIEL_API_BASE must use https:// — refusing to send the API key over plain HTTP. " +
      "(http:// is allowed only for localhost/127.0.0.1/::1 during local development and tests.)",
      { code: "invalid_api_base" });
  }
  return url.href.replace(/\/+$/, "");
}

const sleepDefault = (ms) => new Promise((r) => setTimeout(r, ms));

export function createClient({
  apiKey = process.env.HASVIEL_API_KEY || "",
  base = process.env.HASVIEL_API_BASE || DEFAULT_BASE,
  fetchImpl = globalThis.fetch,
  timeoutMs = 30000,
} = {}) {
  let cleanBase = null; // validated on first request, before the key is used
  const redact = (text) => (apiKey ? String(text).split(apiKey).join("[redacted]") : String(text));

  function requireKey() {
    if (!apiKey) throw new HasvielError(NO_KEY_MESSAGE, { code: "missing_api_key" });
  }

  async function request(method, path, { body, headers = {} } = {}) {
    requireKey();
    if (cleanBase === null) cleanBase = validateApiBase(base);
    let res;
    try {
      res = await fetchImpl(cleanBase + path, {
        method,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
          ...(body ? { "Content-Type": "application/json" } : {}),
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      const timedOut = err?.name === "TimeoutError" || err?.name === "AbortError";
      throw new HasvielError(
        timedOut
          ? `Request to the Hasviel Studio API timed out after ${Math.round(timeoutMs / 1000)}s.`
          : `Could not reach the Hasviel Studio API: ${redact(err?.message || err)}`,
        { code: timedOut ? "timeout" : "network_error" },
      );
    }
    let data = null;
    const text = await res.text().catch(() => "");
    if (text) { try { data = JSON.parse(text); } catch { /* handled below */ } }
    if (!res.ok) {
      const apiError = data?.error || {};
      let message = apiError.message || `Hasviel Studio API error (HTTP ${res.status}).`;
      if (apiError.code === "public_api_disabled") {
        message += " The public API is not enabled yet — try the free guest scan at " + GUEST_SCAN_URL;
      }
      throw new HasvielError(redact(message), {
        code: apiError.code || "api_error",
        status: res.status,
        retryAfterSeconds: apiError.retryAfterSeconds ?? null,
      });
    }
    if (data === null) {
      throw new HasvielError("The Hasviel Studio API returned a response that was not valid JSON.", { code: "bad_response", status: res.status });
    }
    return data;
  }

  const client = {
    hasKey: () => Boolean(apiKey),
    account: () => request("GET", "/account"),
    listScans: (limit = 20) => request("GET", `/scans?limit=${encodeURIComponent(limit)}`),
    getScan: (id) => request("GET", `/scans/${encodeURIComponent(id)}`),
    deleteSelfKey: () => request("DELETE", "/keys/self"),
    createScan(url, profile = "quick") {
      if (!["quick", "deep"].includes(profile)) {
        throw new HasvielError(`Profile must be "quick" or "deep", got: ${profile}`, { code: "invalid_profile" });
      }
      return request("POST", "/scans", {
        body: { url: normalizeUrl(url), profile, authorizationConfirmed: true },
        headers: { "Idempotency-Key": randomUUID() },
      });
    },
    // Poll until the scan finishes. Backoff grows 1.5x up to 10s;
    // a retryAfterSeconds from the API is always honoured.
    async waitForScan(id, { timeoutMs: waitMs = 300000, pollMs = 2000, sleep = sleepDefault, onProgress = null } = {}) {
      const deadline = Date.now() + waitMs;
      let delay = pollMs;
      for (;;) {
        let scan;
        try {
          ({ scan } = await client.getScan(id));
        } catch (err) {
          if (err instanceof HasvielError && err.retryAfterSeconds != null && Date.now() < deadline) {
            await sleep(Math.min(err.retryAfterSeconds * 1000, Math.max(0, deadline - Date.now())));
            continue;
          }
          throw err;
        }
        if (onProgress) onProgress(scan);
        if (TERMINAL_STATUSES.has(String(scan?.status || "").toLowerCase())) return scan;
        if (Date.now() >= deadline) {
          throw new HasvielError(
            `Scan ${id} is still ${scan?.status || "running"} after ${Math.round(waitMs / 1000)}s. ` +
            `Check it later with: hasviel scan ${id}`,
            { code: "wait_timeout" },
          );
        }
        await sleep(Math.min(delay, Math.max(0, deadline - Date.now())));
        delay = Math.min(delay * 1.5, 10000);
      }
    },
  };
  return client;
}

const SEVERITY_ORDER = ["critical", "high", "medium", "low", "info"];
export function meetsThreshold(scan, failOn = "high") {
  if (!failOn || failOn === "none") return false;
  const counts = scan?.findingsCount || {};
  const idx = SEVERITY_ORDER.indexOf(failOn);
  if (idx === -1) return false;
  return SEVERITY_ORDER.slice(0, idx + 1).some((sev) => (counts[sev] || 0) > 0);
}

export function formatScanHuman(scan) {
  const lines = [];
  lines.push(`Scan ${scan.id} — ${scan.target || ""}`);
  lines.push(`Status: ${scan.status}${scan.profile ? ` (${scan.profile} profile)` : ""}`);
  if (scan.score != null) lines.push(`Page score: ${scan.score}/100${scan.riskLabel ? ` — ${scan.riskLabel}` : ""}`);
  // Per-engine scores (SEO, Design Quality, JavaScript, ...) come from the
  // website scan on the server; the CLI/MCP only display what the API
  // returns for this plan, they run no local checks of their own.
  if (Array.isArray(scan.scorecards) && scan.scorecards.length) {
    const cards = scan.scorecards
      .map((c) => {
        const name = c?.name || c?.title || c?.engine || c?.label || c?.id;
        const value = c?.score ?? c?.value;
        return name && value != null ? `- ${name}: ${value}/100` : null;
      })
      .filter(Boolean);
    if (cards.length) lines.push("", "Engine scores (from the website scan):", ...cards);
  }
  const c = scan.findingsCount;
  if (c) lines.push(`Findings: ${c.total ?? 0} total (${c.critical ?? 0} critical, ${c.high ?? 0} high, ${c.medium ?? 0} medium, ${c.low ?? 0} low, ${c.info ?? 0} info)`);
  if (Array.isArray(scan.topFixes) && scan.topFixes.length) {
    lines.push("", "Top fixes:");
    for (const fix of scan.topFixes) {
      lines.push(`- [${fix.severity || "info"}] ${fix.title || "Finding"}`);
      if (fix.plainLanguage) lines.push(`  ${fix.plainLanguage}`);
      if (fix.fix) lines.push(`  Fix: ${fix.fix}`);
    }
  }
  if (scan.error) lines.push("", `Error: ${typeof scan.error === "string" ? scan.error : scan.error.message || JSON.stringify(scan.error)}`);
  if (scan.reportUrl) lines.push("", `Full report: ${scan.reportUrl}`);
  return lines.join("\n");
}
