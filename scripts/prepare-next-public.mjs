import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { markdownSearchIndex } from "../lib/markdown-content.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "public");
const expectedOutput = path.resolve(root, "public");
const staticFiles = [
  ".nojekyll",
  "CNAME",
  "agent-instructions.md",
  "agent-mode.md",
  "agent.md",
  "api-versioning.md",
  "auth.md",
  "developers.md",
  "entity.json",
  "favicon.ico",
  "index.md",
  "llms-full.txt",
  "llms.md",
  "llms.txt",
  "openapi.json",
  "pricing.json",
  "pricing.md",
  "robots.txt",
  "sandbox.json",
  "schema-map.xml",
  "server.json",
  "sitemap.xml",
];

if (output !== expectedOutput || path.dirname(output) !== root) {
  throw new Error("Generated public output must stay inside the project root.");
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const relativePath of [...staticFiles, "assets", ".well-known"]) {
  const source = path.join(root, relativePath);
  if (!fs.existsSync(source)) throw new Error("Missing public path: " + relativePath);
  fs.cpSync(source, path.join(output, relativePath), { recursive: true });
}

for (const relativePath of ["api/llms.txt", "api/llms.txt.md"]) {
  const destination = path.join(output, relativePath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(path.join(root, relativePath), destination);
}

fs.copyFileSync(path.join(root, "agent.md"), path.join(output, "AGENTS.md"));
fs.writeFileSync(
  path.join(output, "assets", "js", "markdown-index.js"),
  "window.NHANAZ_MARKDOWN_INDEX = " + JSON.stringify(markdownSearchIndex()).replace(/</g, "\\u003c") + ";\n",
);

if (!fs.existsSync(path.join(output, "sitemap.xml"))) {
  throw new Error("Generated public assets are missing sitemap.xml");
}

console.log("Prepared Next.js public assets.");
