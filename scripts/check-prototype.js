const fs = require("node:fs");
const path = require("node:path");

const htmlPath = path.join(__dirname, "../prototype/index.html");
const html = fs.readFileSync(htmlPath, "utf8");
const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/g)];
if (scripts.length === 0) throw new Error("No inline scripts found in prototype/index.html");
for (const [index, match] of scripts.entries()) {
  try { new Function(match[1]); }
  catch (error) { throw new Error("Prototype inline script " + (index + 1) + " is invalid: " + error.message); }
}
console.log("Validated " + scripts.length + " inline prototype scripts.");
