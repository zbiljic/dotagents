#!/usr/bin/env node
// Generates the plugin marketplace, a Claude Code and a Codex plugin manifest for each
// set, and THIRD_PARTY_NOTICES.md, from sets.json and each set's skills-lock.json.
// Usage: node scripts/gen-manifests.mjs [--check]
//   --check  write nothing; exit 1 if a generated file is missing or stale

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { config, licenseFile, lockedSkills, root, setDir, setNames, skillsIn } from "./sets.mjs";

const check = process.argv.includes("--check");
const { marketplace, sets } = config;
const problems = [];

// A plugin is named after its set, with the marketplace prefix, so that its skills are
// shown as zbase:<skill> and cannot be mistaken for another marketplace's "base".
const pluginName = (set) => `${marketplace.pluginPrefix ?? ""}${set}`;

// Every directory under skills/ is either a skill or a declared set.
for (const entry of readdirSync(join(root, "skills"), { withFileTypes: true })) {
  if (!entry.isDirectory() || existsSync(join(root, "skills", entry.name, "SKILL.md"))) continue;
  if (!setNames.includes(entry.name)) problems.push(`skills/${entry.name} is not a skill and not a set in sets.json`);
}
for (const set of setNames) {
  if (skillsIn(set).length === 0) problems.push(`sets.json lists "${set}" but ${setDir(set)} holds no skills`);
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const files = {
  ".claude-plugin/marketplace.json": json({
    name: marketplace.name,
    description: marketplace.description,
    owner: marketplace.owner,
    plugins: setNames.map((set) => ({
      name: pluginName(set),
      source: `./${setDir(set)}`,
      description: sets[set].description,
      category: sets[set].category,
    })),
  }),
};

// The set directory is the plugin root, and its skills sit directly inside it. Each one
// is listed, because Codex does not search the plugin root for skills.
for (const set of setNames) {
  const base = {
    name: pluginName(set),
    description: sets[set].description,
    author: marketplace.owner,
    skills: skillsIn(set).map((name) => `./${name}`),
  };
  files[`${setDir(set)}/.claude-plugin/plugin.json`] = json(base);
  files[`${setDir(set)}/.codex-plugin/plugin.json`] = json({
    ...base,
    interface: {
      displayName: pluginName(set),
      shortDescription: sets[set].description,
      category: sets[set].category,
    },
  });
}

const noticeRows = setNames.flatMap((set) =>
  Object.entries(lockedSkills(set)).map(
    ([name, entry]) =>
      `| \`${setDir(set)}/${name}\` | [${entry.source}](https://github.com/${entry.source}) | \`${entry.commit.slice(0, 12)}\` | [${licenseFile(entry.source)}](${licenseFile(entry.source)}) |`,
  ),
);
files["THIRD_PARTY_NOTICES.md"] = `# Third-party notices

Generated from each set's skills-lock.json; do not edit. Skills copied from other
repositories, with the license text of each source repository under licenses/.

| Path | Source | Commit | License text |
|---|---|---|---|
${noticeRows.join("\n")}
`;

for (const [relativePath, content] of Object.entries(files)) {
  const path = join(root, relativePath);
  const current = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (current === content) continue;
  if (check) {
    problems.push(`${relativePath} is ${current === null ? "missing" : "stale"}; run: mise run manifests:gen`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
    console.log(`wrote ${relativePath}`);
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`error: ${problem}`);
  process.exit(1);
}
