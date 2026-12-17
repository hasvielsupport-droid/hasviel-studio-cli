#!/usr/bin/env node
// Hasviel Studio MCP server (stdio, JSON-RPC 2.0).
// Tools call the Hasviel Studio API with HASVIEL_API_KEY from the environment.
// The key is never logged. Errors are returned as isError tool content.
import { createInterface } from "node:readline";
import { createClient, formatScanHuman, HasvielError, VERSION } from "../lib/client.mjs";

const client = createClient();
const pollMs = Number(process.env.HASVIEL_POLL_MS) || 2000;
const send = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");

// MCP protocol versions this server actually speaks. On initialize we echo
// the client's version when we support it; for an unknown/newer version we
// answer with our newest supported one and let the client decide whether
// to continue (per the MCP lifecycle spec) instead of blindly echoing a
// version we may not implement.
const SUPPORTED_PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const TOOLS = [
  {
    name: "audit_url",
    description: "Audit a website you own or are authorised to test with Hasviel Studio. The website scan runs on Hasviel Studio (11 engines, 19 check areas: security, SEO check, page score, JavaScript check, Design Quality, performance, accessibility and more, explained in plain language); this MCP server only starts it via the API and returns the result — it runs no local checks. Full per-engine brief and 15 copy-ready fix prompts are in the report (Pro). Creates a scan and waits for it to finish. Requires HASVIEL_API_KEY in the server environment.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Website URL to audit, e.g. https://example.com" },
        profile: { type: "string", enum: ["quick", "deep"], description: "Scan profile (default quick)" },
      },
      required: ["url"],
    },
  },
  {
    name: "get_scan",
    description: "Get one Hasviel Studio scan by its id, including page score, engine scores returned by the API, finding counts and top fixes.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "list_scans",
    description: "List recent Hasviel Studio scans for this API key's account.",
    inputSchema: { type: "object", properties: { limit: { type: "integer", minimum: 1, maximum: 100, description: "How many scans to return, 1-100 (default 20)" } } },
  },
  {
    name: "account",
    description: "Show the Hasviel Studio account, quota and API key details (name, prefix, scopes, bound site) for HASVIEL_API_KEY.",
    inputSchema: { type: "object", properties: {} },
  },
];

async function callTool(name, args = {}) {
  if (name === "audit_url") {
    if (!args.url) throw new HasvielError("audit_url needs a url argument.", { code: "bad_args" });
    const created = await client.createScan(args.url, args.profile || "quick");
    const scan = await client.waitForScan(created.scan.id, { timeoutMs: 300000, pollMs });
    return { scan, quota: created.quota, summary: formatScanHuman(scan) };
  }
  if (name === "get_scan") {
    if (!args.id) throw new HasvielError("get_scan needs an id argument.", { code: "bad_args" });
    return client.getScan(args.id);
  }
  if (name === "list_scans") {
    const raw = args.limit ?? 20;
    if (typeof raw !== "number" || !Number.isFinite(raw)) {
      throw new HasvielError(`list_scans limit must be a number, got: ${JSON.stringify(raw)}`, { code: "bad_args" });
    }
    return client.listScans(Math.min(100, Math.max(1, Math.floor(raw))));
  }
  if (name === "account") return client.account();
  throw new HasvielError(`Unknown tool: ${name}`, { code: "unknown_tool" });
}

async function handle(msg) {
  const isNotification = msg.id === undefined || msg.id === null;
  try {
    if (msg.method === "initialize") {
      if (isNotification) return;
      send({ jsonrpc: "2.0", id: msg.id, result: {
        protocolVersion: SUPPORTED_PROTOCOL_VERSIONS.includes(msg.params?.protocolVersion)
          ? msg.params.protocolVersion
          : SUPPORTED_PROTOCOL_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "hasviel-studio", version: VERSION },
      } });
    } else if (msg.method === "ping") {
      if (!isNotification) send({ jsonrpc: "2.0", id: msg.id, result: {} });
    } else if (msg.method === "tools/list") {
      if (!isNotification) send({ jsonrpc: "2.0", id: msg.id, result: { tools: TOOLS } });
    } else if (msg.method === "tools/call") {
      if (isNotification) return;
      try {
        const result = await callTool(msg.params?.name, msg.params?.arguments || {});
        send({ jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] } });
      } catch (err) {
        send({ jsonrpc: "2.0", id: msg.id, result: {
          content: [{ type: "text", text: `Error (${err.code || "error"}): ${err.message}` }],
          isError: true,
        } });
      }
    } else if (!isNotification) {
      send({ jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: `Method not found: ${msg.method}` } });
    }
    // Notifications (e.g. notifications/initialized) get no response.
  } catch (err) {
    if (!isNotification) send({ jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: String(err?.message || err) } });
  }
}

const rl = createInterface({ input: process.stdin });
// Requests are handled concurrently, not queued behind each other: a long
// audit_url call (which polls for minutes) must not block ping/tools/list,
// or the client will think the server is dead. JSON-RPC responses carry
// their request id, so out-of-order replies are safe; each stdout write is
// a single line, so replies cannot interleave. Pending fetches/timers keep
// the process alive until in-flight calls finish even if stdin closes.
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); }
  catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  handle(msg);
});
