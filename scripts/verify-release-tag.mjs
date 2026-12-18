import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const tagPattern = /^v0\.(0|[1-9]\d*)\.(0|[1-9]\d{0,2})$/;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const tag = process.argv[2] ?? `v${version}`;
const match = tag.match(tagPattern);

if (!match || tag !== `v${version}`) {
  throw new Error(`Expected a release tag matching package.json, got ${tag}`);
}

const history = git("tag", "--merged", "HEAD", "--sort=-version:refname").split("\n");
const previous = history.find((candidate) => candidate !== tag && tagPattern.test(candidate));
const [, minor, patch] = previous?.match(tagPattern) ?? ["", "0", "0"];
const expected = Number(patch) === 999 ? `v0.${Number(minor) + 1}.0` : `v0.${minor}.${Number(patch) + 1}`;

if (tag !== expected) {
  throw new Error(`Expected ${expected} after ${previous ?? "the initial commit"}, got ${tag}`);
}

const changelog = readFileSync("CHANGELOG.md", "utf8");
const entry = changelog.split("\n## ").find((section) => section.startsWith(`[${version}]`));
const highlights = entry?.split("\n### Highlights\n")[1]?.split(/\n### /)[0] ?? "";
const bullets = highlights.split("\n").filter((line) => line.startsWith("* "));
const validBullet = /^\* \*\*[^*]+\*\*: [^\u2014]+$/;
if (bullets.length < 2 || bullets.length > 4 || !bullets.every((line) => validBullet.test(line))) {
  throw new Error(`CHANGELOG.md needs two to four release highlights for ${version}`);
}

console.log(JSON.stringify({ tag, previous, version, highlights: bullets }));
