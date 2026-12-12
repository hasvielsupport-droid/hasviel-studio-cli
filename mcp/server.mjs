#!/usr/bin/env node
// Hasviel Studio MCP server (stdio, JSON-RPC 2.0).
// Tools call the Hasviel Studio API with HASVIEL_API_KEY from the environment.
// The key is never logged. Errors are returned as isError tool content.
import { createInterface } from "node:readline";
import { createClient, formatScanHuman, HasvielError, VERSION } from "../lib/client.mjs";

const client = createClient();
const pollMs = Number(process.env.HASVIEL_POLL_MS) || 2000;
const send = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");

const TOOLS = [
  {
    name: "audit_url",
    description: "Audit a website you own or are authorised to test with Hasviel Studio (security, SEO, performance, accessibility and more, explained in plain language). Creates a scan and waits for it to finish. Requires HASVIEL_API_KEY in the server environment.",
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
    description: "Get one Hasviel Studio scan by its id, including score, finding counts and top fixes.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "list_scans",
    description: "List recent Hasviel Studio scans for this API key's account.",
    inputSchema: { type: "object", properties: { limit: { type: "number", description: "How many scans to return (default 20)" } } },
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
  if (name === "list_scans") return client.listScans(args.limit ?? 20);
  if (name === "account") return client.account();
  throw new HasvielError(`Unknown tool: ${name}`, { code: "unknown_tool" });
}

async function handle(msg) {
  const isNotification = msg.id === undefined || msg.id === null;
  try {
    if (msg.method === "initialize") {
      if (isNotification) return;
      send({ jsonrpc: "2.0", id: msg.id, result: {
        protocolVersion: msg.params?.protocolVersion || "2024-11-05",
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
let queue = Promise.resolve();
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); }
  catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  queue = queue.then(() => handle(msg));
});
