#!/usr/bin/env node
// Generates the Claude Code and Codex marketplace and plugin manifests, and
// THIRD_PARTY_NOTICES.md, from sources.yaml.
// Usage: node scripts/gen-manifests.mjs [--check]
//   --check  write nothing; exit 1 if any generated file is missing or stale

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { declaredImports, loadSources, root } from "./sources.mjs";

const check = process.argv.includes("--check");
const sources = loadSources();
const { marketplace, plugins } = sources;

const problems = [];
const onDisk = readdirSync(join(root, "plugins"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const declared = plugins.map((plugin) => plugin.name);
for (const name of onDisk) {
  if (!declared.includes(name)) problems.push(`plugins/${name} is not listed in sources.yaml`);
}
for (const name of declared) {
  if (!existsSync(join(root, "plugins", name, "skills"))) {
    problems.push(`sources.yaml lists "${name}" but plugins/${name}/skills does not exist`);
  }
}

const files = {
  ".claude-plugin/marketplace.json": {
    name: marketplace.name,
    description: marketplace.description,
    owner: marketplace.owner,
    plugins: plugins.map((plugin) => ({
      name: plugin.name,
      source: `./plugins/${plugin.name}`,
      description: plugin.description,
      category: plugin.category,
    })),
  },
};
for (const plugin of plugins) {
  const base = { name: plugin.name, description: plugin.description, author: marketplace.owner };
  files[`plugins/${plugin.name}/.claude-plugin/plugin.json`] = base;
  files[`plugins/${plugin.name}/.codex-plugin/plugin.json`] = {
    ...base,
    skills: "./skills/",
    interface: {
      displayName: plugin.name,
      shortDescription: plugin.description,
      category: plugin.category,
    },
  };
}

for (const [relativePath, value] of Object.entries(files)) {
  files[relativePath] = `${JSON.stringify(value, null, 2)}\n`;
}

const licenseFile = (repo) => `licenses/${repo.replace("/", "-")}.txt`;
const noticeRows = declaredImports(sources).map(
  (entry) =>
    `| \`${entry.dir}\` | [${entry.repo}](https://github.com/${entry.repo}) | ${entry.license} | [${licenseFile(entry.repo)}](${licenseFile(entry.repo)}) |`,
);
files["THIRD_PARTY_NOTICES.md"] = `# Third-party notices

Generated from sources.yaml; do not edit. Skills copied from other repositories, with the
license text of each source repository under licenses/.

| Path | Source | License | License text |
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
