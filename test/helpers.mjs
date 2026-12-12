import { createServer } from "node:http";

export const completedScan = {
  id: "scan_1", target: "https://example.com/", status: "completed", profile: "quick",
  createdAt: "2026-12-12T00:00:00Z", startedAt: "2026-12-12T00:00:01Z", completedAt: "2026-12-12T00:00:05Z",
  progress: { completedGroups: 13, totalGroups: 13, percent: 100 },
  score: 72, riskLabel: "Medium risk",
  findingsCount: { critical: 0, high: 1, medium: 2, low: 0, info: 1, total: 4 },
  scorecards: [], topFixes: [{ title: "Missing security header", severity: "high", plainLanguage: "A protective header is missing.", fix: "Add the header." }],
  reportUrl: "https://hasvielstudio.site/report/scan_1", error: null,
};

// Mock Hasviel API. options: {pollsBeforeDone, failCreate:{status,body}, requireKey}
export async function startMockApi(options = {}) {
  const state = { polls: 0, requests: [] };
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      state.requests.push({ method: req.method, url: req.url, auth: req.headers.authorization, idempotency: req.headers["idempotency-key"], body });
      const json = (status, obj) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
      if (options.requireKey && req.headers.authorization !== `Bearer ${options.requireKey}`) {
        return json(401, { error: { code: "invalid_key", message: "Invalid API key." } });
      }
      if (req.method === "GET" && req.url === "/api/v1/account") {
        return json(200, { account: { plan: "free", emailVerified: true }, quota: { limit: 3, used: 1, remaining: 2 }, key: { name: "CI", prefix: "hs_live_ab", scopes: ["scans:create", "scans:read"], siteHost: "example.com" } });
      }
      if (req.method === "POST" && req.url === "/api/v1/scans") {
        if (options.failCreate) return json(options.failCreate.status, options.failCreate.body);
        return json(201, { scan: { ...completedScan, status: "running", score: null }, quota: { limit: 3, used: 2, remaining: 1 } });
      }
      if (req.method === "GET" && req.url === "/api/v1/scans/scan_1") {
        state.polls++;
        if (options.retryOnce && state.polls === 1) return json(429, { error: { code: "rate_limited", message: "Slow down.", retryAfterSeconds: 0.05 } });
        const done = state.polls > (options.pollsBeforeDone ?? 1);
        return json(200, { scan: done ? completedScan : { ...completedScan, status: "running", score: null, progress: { completedGroups: 5, totalGroups: 13, percent: 38 } } });
      }
      if (req.method === "GET" && req.url.startsWith("/api/v1/scans?")) return json(200, { scans: [completedScan] });
      if (req.method === "DELETE" && req.url === "/api/v1/keys/self") return json(200, { ok: true });
      return json(404, { error: { code: "not_found", message: "Not found." } });
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}/api/v1`, state, close: () => server.close() };
}
