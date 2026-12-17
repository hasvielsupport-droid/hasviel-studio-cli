import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startMockApi } from "./helpers.mjs";

const CLI = fileURLToPath(new URL("../bin/hasviel.mjs", import.meta.url));
function run(args, env) {
  return new Promise((resolve) => {
    execFile(process.execPath, [CLI, ...args], { env: { ...process.env, HASVIEL_POLL_MS: "1", ...env } }, (err, stdout, stderr) => {
      resolve({ code: err?.code ?? 0, stdout, stderr });
    });
  });
}

test("audit waits, prints plain language, exits 2 on high findings (default gate)", async () => {
  const api = await startMockApi({ requireKey: "hs_live_test" });
  try {
    const env = { HASVIEL_API_KEY: "hs_live_test", HASVIEL_API_BASE: api.base };
    const gated = await run(["audit", "https://example.com"], env);
    assert.equal(gated.code, 2);
    assert.match(gated.stdout, /Page score: 72\/100/);
    assert.match(gated.stdout, /Top fixes:/);
    assert.match(gated.stdout, /Full report: https:\/\/hasvielstudio\.site\/report\/scan_1/);
    assert.ok(!gated.stdout.includes("hs_live_test") && !gated.stderr.includes("hs_live_test"));

    const passing = await run(["audit", "https://example.com", "--fail-on", "critical", "--json"], env);
    assert.equal(passing.code, 0);
    assert.equal(JSON.parse(passing.stdout).scan.id, "scan_1");

    const noWait = await run(["audit", "https://example.com", "--no-wait", "--json"], env);
    assert.equal(noWait.code, 0);
    assert.equal(JSON.parse(noWait.stdout).scan.status, "running");
  } finally { api.close(); }
});

test("account, scans, scan, help, version", async () => {
  const api = await startMockApi({ requireKey: "hs_live_test", pollsBeforeDone: 0 });
  try {
    const env = { HASVIEL_API_KEY: "hs_live_test", HASVIEL_API_BASE: api.base };
    assert.match((await run(["account"], env)).stdout, /Plan: free/);
    assert.match((await run(["scans", "--limit", "5"], env)).stdout, /scan_1/);
    assert.match((await run(["scan", "scan_1"], env)).stdout, /Page score: 72/);
    assert.match((await run(["--help"], env)).stdout, /hasviel audit/);
    assert.equal((await run(["--version"], env)).stdout.trim(), "0.3.0");
  } finally { api.close(); }
});

test("no key: honest instructions, guest link, exit 1, no scan claimed", async () => {
  const res = await run(["audit", "https://example.com"], { HASVIEL_API_KEY: "" });
  assert.equal(res.code, 1);
  assert.match(res.stderr, /API Keys page/);
  assert.match(res.stderr, /HASVIEL_API_KEY/);
  assert.match(res.stderr, /free guest scan/);
  assert.match(res.stderr, /No scan was run/);
});
