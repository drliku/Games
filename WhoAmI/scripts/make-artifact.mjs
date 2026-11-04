// Turns dist/index.html into dist/artifact.html: the same page without the
// doctype/html/head/body wrapper, for hosts that supply their own skeleton
// (such as Claude Artifacts). Also prints the supporting files to publish.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const html = readFileSync(join(dist, "index.html"), "utf8");

const head = html.match(/<head>([\s\S]*)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*)<\/body>/)[1];

const headContent = head
  .replace(/\s*<meta charset[^>]*>/i, "")
  .replace(/\s*<meta name="viewport"[^>]*>/i, "")
  .replace(/\s*<link rel="icon"[^>]*>/i, "")
  .replace(/ crossorigin(?=[\s>])/g, "");

// Title first: hosts only scan the start of the file for it.
const title = headContent.match(/<title>[\s\S]*?<\/title>/)[0];
const rest = headContent.replace(title, "");
writeFileSync(join(dist, "artifact.html"), `${title}\n${rest.trim()}\n${body.trim()}\n`);

const files = [
  ...readdirSync(join(dist, "assets")).map((f) => `assets/${f}`),
  ...readdirSync(join(dist, "portraits")).map((f) => `portraits/${f}`),
  "brand/logo.png",
  "brand/mark.png",
];
writeFileSync(join(dist, "artifact-files.json"), JSON.stringify(files));
console.log(`Wrote dist/artifact.html and ${files.length} supporting files.`);
