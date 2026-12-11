import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "public", "app-version.json");
const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(packageJson.version);
if (!match) throw new Error(`Unsupported package version: ${packageJson.version}`);

const [, majorText, minorText, patchText] = match;
const [major, minor, patch] = [majorText, minorText, patchText].map(Number);
if (major >= 1000 || minor >= 1000 || patch >= 1000) {
  throw new Error(`Version components must be less than 1000: ${packageJson.version}`);
}

const tag = (process.argv[2] || "HP").toUpperCase();
if (tag !== "HP" && tag !== "GH") throw new Error(`Unsupported app version tag: ${tag}`);

const data = {
  build: major * 1000000 + minor * 1000 + patch,
  at: new Date().toISOString(),
  tag,
  version: `v${packageJson.version}-${tag}`,
};
fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

const htmlFile = path.join(root, "index.html");
if (fs.existsSync(htmlFile)) {
  let html = fs.readFileSync(htmlFile, "utf8");
  html = html.replace(
    /<meta name="app-build" content="\d+">/,
    `<meta name="app-build" content="${data.build}">`
  );
  html = html.replace(
    /<meta name="app-version" content="[^"]*">/,
    `<meta name="app-version" content="${data.version}">`
  );
  fs.writeFileSync(htmlFile, html);
}

console.log(`App version synced -> ${data.version} (${data.at})`);
