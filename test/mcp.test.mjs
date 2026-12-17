import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startMockApi } from "./helpers.mjs";

const SERVER = fileURLToPath(new URL("../mcp/server.mjs", import.meta.url));

function talk(env, lines) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [SERVER], { env: { ...process.env, HASVIEL_POLL_MS: "1", ...env } });
    let out = "";
    proc.stdout.on("data", (c) => (out += c));
    proc.on("error", reject);
    proc.stdin.end(lines.join("\n") + "\n");
    proc.on("close", () => resolve(out.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l))));
  });
}

test("MCP initialize, ping, tools/list, tools/call; notifications silent; bad JSON safe", async () => {
  const api = await startMockApi({ requireKey: "hs_live_test" });
  try {
    const env = { HASVIEL_API_KEY: "hs_live_test", HASVIEL_API_BASE: api.base };
    const replies = await talk(env, [
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } }),
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "ping" }),
      JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/list" }),
      JSON.stringify({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "audit_url", arguments: { url: "https://example.com" } } }),
      JSON.stringify({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "account", arguments: {} } }),
      JSON.stringify({ jsonrpc: "2.0", id: 6, method: "no/such/method" }),
      "this is not json",
    ]);
    const byId = new Map(replies.map((r) => [r.id, r]));
    assert.equal(byId.get(1).result.serverInfo.name, "hasviel-studio");
    assert.deepEqual(byId.get(2).result, {});
    assert.deepEqual(byId.get(3).result.tools.map((t) => t.name), ["audit_url", "get_scan", "list_scans", "account"]);
    const audit = JSON.parse(byId.get(4).result.content[0].text);
    assert.equal(audit.scan.status, "completed");
    assert.match(audit.summary, /Page score: 72/);
    assert.equal(JSON.parse(byId.get(5).result.content[0].text).account.plan, "free");
    assert.equal(byId.get(6).error.code, -32601);
    assert.ok(replies.some((r) => r.error?.code === -32700));
    assert.equal(replies.length, 7); // notification produced no reply
    assert.ok(!JSON.stringify(replies).includes("hs_live_test"));
  } finally { api.close(); }
});

test("MCP tool error is isError content, not a crash (no key)", async () => {
  const replies = await talk({ HASVIEL_API_KEY: "" }, [
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "audit_url", arguments: { url: "https://example.com" } } }),
  ]);
  assert.equal(replies[0].result.isError, true);
  assert.match(replies[0].result.content[0].text, /missing_api_key/);
});
