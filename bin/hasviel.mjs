#!/usr/bin/env node
// Hasviel Studio CLI — honest launcher until the public API launches.
const [cmd, url] = process.argv.slice(2);
if (cmd !== "audit" || !url) {
  console.log("Usage: npx hasviel audit <url>\nExample: npx hasviel audit https://example.com");
  process.exit(cmd ? 1 : 0);
}
let target;
try { target = new URL(url.startsWith("http") ? url : "https://" + url); }
catch { console.error("That does not look like a valid URL:", url); process.exit(1); }
const scan = "https://hasvielstudio.site/?url=" + encodeURIComponent(target.href);
console.log("Free Hasviel Studio scan for", target.href);
console.log(scan);
console.log("Open the link to run the scan — results explain every problem in plain language.");
