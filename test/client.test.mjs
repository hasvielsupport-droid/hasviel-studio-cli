import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient, meetsThreshold, normalizeUrl } from "../lib/client.mjs";
import { startMockApi, completedScan } from "./helpers.mjs";

test("client creates a scan with auth + idempotency and polls to completion", async () => {
  const api = await startMockApi({ pollsBeforeDone: 2, requireKey: "hs_live_test" });
  try {
    const client = createClient({ apiKey: "hs_live_test", base: api.base });
    const created = await client.createScan("example.com", "quick");
    assert.equal(created.scan.id, "scan_1");
    const post = api.state.requests.find((r) => r.method === "POST");
    assert.equal(post.auth, "Bearer hs_live_test");
    assert.ok(post.idempotency);
    assert.deepEqual(JSON.parse(post.body), { url: "https://example.com/", profile: "quick", authorizationConfirmed: true });
    const scan = await client.waitForScan("scan_1", { pollMs: 1, timeoutMs: 5000 });
    assert.equal(scan.status, "completed");
    assert.equal(scan.score, 72);
  } finally { api.close(); }
});

test("client honours retryAfterSeconds while polling", async () => {
  const api = await startMockApi({ pollsBeforeDone: 0, retryOnce: true });
  try {
    const client = createClient({ apiKey: "hs_live_test", base: api.base });
    const scan = await client.waitForScan("scan_1", { pollMs: 1, timeoutMs: 5000 });
    assert.equal(scan.status, "completed");
  } finally { api.close(); }
});

test("API errors surface code/message and never leak the key", async () => {
  const api = await startMockApi({ failCreate: { status: 503, body: { error: { code: "public_api_disabled", message: "Public API is disabled." } } } });
  try {
    const client = createClient({ apiKey: "hs_live_secretvalue", base: api.base });
    await assert.rejects(client.createScan("https://example.com"), (err) => {
      assert.equal(err.code, "public_api_disabled");
      assert.equal(err.status, 503);
      assert.ok(!err.message.includes("hs_live_secretvalue"));
      return true;
    });
  } finally { api.close(); }
});

test("missing key fails honestly before any request", async () => {
  const client = createClient({ apiKey: "", base: "http://127.0.0.1:1/api/v1" });
  await assert.rejects(client.account(), (err) => err.code === "missing_api_key" && /No scan was run/.test(err.message));
});

test("threshold + url helpers", () => {
  assert.equal(meetsThreshold(completedScan, "high"), true);
  assert.equal(meetsThreshold(completedScan, "critical"), false);
  assert.equal(meetsThreshold(completedScan, "none"), false);
  assert.equal(normalizeUrl("example.com"), "https://example.com/");
  assert.throws(() => normalizeUrl("not a url"), /valid/);
});
