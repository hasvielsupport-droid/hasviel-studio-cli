#!/usr/bin/env node
// Hasviel Studio CLI — audit a website via the Hasviel Studio API.
// Exit codes: 0 = done / passed, 2 = findings at or above --fail-on, 1 = error.
import { createClient, formatScanHuman, meetsThreshold, HasvielError, VERSION, GUEST_SCAN_URL } from "../lib/client.mjs";

const HELP = `Hasviel Studio CLI ${VERSION}
Audit a website for security, SEO, page score, JavaScript and Design
Quality problems, explained in plain language. The scan itself runs on
Hasviel Studio (11 engines, 19 check areas); this CLI starts it via the
API and shows the score, engine scores and top fixes — it runs no local
checks. Full per-engine brief and 15 copy-ready fix prompts are in the
report (Pro).

Usage:
  hasviel audit <url> [--profile quick|deep] [--json] [--no-wait]
                      [--timeout <seconds>] [--fail-on critical|high|medium|low|none]
  hasviel account [--json]
  hasviel scans [--limit <n>] [--json]
  hasviel scan <id> [--json]
  hasviel --help | --version

audit starts a scan and waits for it to finish (default timeout 300s).
--no-wait returns as soon as the scan is created.
--fail-on sets the CI gate (default: high). If findings at or above that
severity exist, the exit code is 2. Use --fail-on none to always pass.

Exit codes: 0 = completed/passed, 2 = fail-on threshold met, 1 = error.

Authentication:
  Create an API key on the API Keys page in your account at
  https://hasvielstudio.site, then:
    export HASVIEL_API_KEY=hs_live_...
  Optional: HASVIEL_API_BASE overrides the API base URL
  (default https://hasvielstudio.site/api/v1). It must be https://
  (http:// is accepted only for localhost, for local development);
  the key is never sent over plain HTTP or to a private address.
  No key? Run a free guest scan in your browser: ${GUEST_SCAN_URL}

Only scan websites you own or are authorised to test.`;

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const [name, inline] = arg.slice(2).split("=", 2);
      if (["json", "no-wait", "help", "version"].includes(name)) flags[name] = true;
      else if (["profile", "timeout", "fail-on", "limit"].includes(name)) {
        flags[name] = inline ?? argv[++i];
        if (flags[name] === undefined || flags[name].startsWith("--")) {
          throw new HasvielError(`--${name} needs a value.`, { code: "bad_args" });
        }
      } else throw new HasvielError(`Unknown option: --${name}\n\n${HELP}`, { code: "bad_args" });
    } else positional.push(arg);
  }
  return { positional, flags };
}

function print(data, json, human) {
  console.log(json ? JSON.stringify(data, null, 2) : human);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const [command, arg] = positional;
  const json = Boolean(flags.json);

  if (flags.version || command === "version") { console.log(VERSION); return 0; }
  if (flags.help || command === "help" || !command) { console.log(HELP); return command || flags.help ? 0 : 1; }

  const arity = { audit: 2, scan: 2, account: 1, scans: 1 };
  if (command in arity && positional.length > arity[command]) {
    throw new HasvielError(
      `Unexpected extra argument(s) for "${command}": ${positional.slice(arity[command]).join(" ")}\n\n${HELP}`,
      { code: "bad_args" });
  }

  const client = createClient();
  const pollMs = Number(process.env.HASVIEL_POLL_MS) || 2000;

  if (command === "audit") {
    if (!arg) throw new HasvielError("Usage: hasviel audit <url>", { code: "bad_args" });
    const profile = flags.profile || "quick";
    const failOn = flags["fail-on"] || "high";
    if (!["critical", "high", "medium", "low", "none"].includes(failOn)) {
      throw new HasvielError(`--fail-on must be critical, high, medium, low or none, got: ${failOn}`, { code: "bad_args" });
    }
    const timeoutSec = flags.timeout === undefined ? 300 : Number(flags.timeout);
    if (!Number.isFinite(timeoutSec) || timeoutSec <= 0) {
      throw new HasvielError(`--timeout must be a positive number of seconds, got: ${flags.timeout}`, { code: "bad_args" });
    }
    const created = await client.createScan(arg, profile);
    let scan = created.scan;
    if (!flags["no-wait"] && scan?.id) {
      scan = await client.waitForScan(scan.id, {
        timeoutMs: timeoutSec * 1000,
        pollMs,
        onProgress: json ? null : (s) => {
          const p = s?.progress;
          if (p?.percent != null) process.stderr.write(`\rScanning… ${p.percent}% (${p.completedGroups ?? "?"}/${p.totalGroups ?? "?"} check groups)`);
        },
      });
      if (!json) process.stderr.write("\n");
    }
    print(flags["no-wait"] ? created : { scan, quota: created.quota }, json, formatScanHuman(scan));
    const status = String(scan?.status || "").toLowerCase();
    if (["failed", "error", "cancelled", "canceled"].includes(status)) return 1;
    if (!flags["no-wait"] && status === "completed" && meetsThreshold(scan, failOn)) {
      if (!json) console.error(`Failing: findings at or above "${failOn}" severity were found (--fail-on ${failOn}).`);
      return 2;
    }
    return 0;
  }

  if (command === "account") {
    const data = await client.account();
    const a = data.account || {}, k = data.key || {};
    print(data, json, [
      `Plan: ${a.plan ?? "unknown"}`,
      `Email verified: ${a.emailVerified ? "yes" : "no"}`,
      `Quota: ${JSON.stringify(data.quota ?? {})}`,
      `API key: ${k.name ?? "(unnamed)"} (${k.prefix ?? ""}…) scopes: ${(k.scopes || []).join(", ") || "none"}${k.siteHost ? `, bound to ${k.siteHost}` : ""}`,
    ].join("\n"));
    return 0;
  }

  if (command === "scans") {
    const limit = flags.limit === undefined ? 20 : Number(flags.limit);
    if (!Number.isInteger(limit) || limit < 1) throw new HasvielError(`--limit must be a positive whole number, got: ${flags.limit}`, { code: "bad_args" });
    const data = await client.listScans(limit);
    const human = (data.scans || []).length
      ? data.scans.map((s) => `${s.id}  ${s.status}  score ${s.score ?? "—"}  ${s.target || ""}  ${s.createdAt || ""}`).join("\n")
      : "No scans yet.";
    print(data, json, human);
    return 0;
  }

  if (command === "scan") {
    if (!arg) throw new HasvielError("Usage: hasviel scan <id>", { code: "bad_args" });
    const data = await client.getScan(arg);
    print(data, json, formatScanHuman(data.scan));
    return ["failed", "error", "cancelled", "canceled"].includes(String(data.scan?.status || "").toLowerCase()) ? 1 : 0;
  }

  throw new HasvielError(`Unknown command: ${command}\n\n${HELP}`, { code: "bad_args" });
}

main()
  .then((code) => { process.exitCode = code; })
  .catch((err) => {
    const json = process.argv.includes("--json");
    const payload = { error: { code: err.code || "error", message: err.message, ...(err.status ? { status: err.status } : {}), ...(err.retryAfterSeconds != null ? { retryAfterSeconds: err.retryAfterSeconds } : {}) } };
    console.error(json ? JSON.stringify(payload, null, 2) : `Error: ${err.message}`);
    process.exitCode = 1;
  });
