#!/usr/bin/env node
// Hasviel Studio MCP server stub (stdio, JSON-RPC).
// Honest scope: exposes audit_url, which returns the free scan link.
// It will call the public API once API keys launch — no fake results.
import { createInterface } from "node:readline";
const rl = createInterface({ input: process.stdin });
const send = (o) => process.stdout.write(JSON.stringify(o) + "\n");
rl.on("line", (line) => {
  let msg; try { msg = JSON.parse(line); } catch { return; }
  if (msg.method === "initialize") {
    send({ jsonrpc: "2.0", id: msg.id, result: {
      protocolVersion: "2024-11-05", capabilities: { tools: {} },
      serverInfo: { name: "hasviel-studio", version: "0.1.0" } } });
  } else if (msg.method === "tools/list") {
    send({ jsonrpc: "2.0", id: msg.id, result: { tools: [{
      name: "audit_url",
      description: "Get a free Hasviel Studio security/SEO audit link for a URL",
      inputSchema: { type: "object", properties: { url: { type: "string" } }, required: ["url"] } }] } });
  } else if (msg.method === "tools/call" && msg.params?.name === "audit_url") {
    const url = String(msg.params.arguments?.url || "");
    const scan = "https://hasvielstudio.site/?url=" + encodeURIComponent(url);
    send({ jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text",
      text: `Free Hasviel Studio scan for ${url}: ${scan}` }] } });
  }
});
