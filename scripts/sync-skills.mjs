#!/usr/bin/env node
// Makes the imported skills on disk match the imports declared in sources.yaml.
// Usage: node scripts/sync-skills.mjs [--check] [--prune]
//   --check  change nothing; exit 1 if disk and sources.yaml disagree
//   --prune  delete imported skills that sources.yaml no longer declares

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { declaredImports, loadSources, root } from "./sources.mjs";

const check = process.argv.includes("--check");
const prune = process.argv.includes("--prune");
const gh = join(root, "scripts/gh.sh");
const key = (repo, path) => `${repo.toLowerCase()}:${path}`;

// Source recorded by `gh skill install` in a skill's frontmatter, or null for an own skill.
function importedFrom(skillDir) {
  const skillFile = join(root, skillDir, "SKILL.md");
  if (!existsSync(skillFile)) return null;
  const frontmatter = readFileSync(skillFile, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const repo = frontmatter.match(/^\s*github-repo:\s*https:\/\/github\.com\/(\S+)\s*$/m)?.[1];
  const path = frontmatter.match(/^\s*github-path:\s*(\S+)\s*$/m)?.[1];
  const pinned = frontmatter.match(/^\s*github-pinned:\s*(\S+)\s*$/m)?.[1];
  return repo && path ? { repo, path, pinned } : null;
}

const sources = loadSources();
const declared = declaredImports(sources);
const declaredDirs = new Set(declared.map((entry) => entry.dir));

const undeclared = [];
for (const plugin of sources.plugins) {
  const skillsDir = `plugins/${plugin.name}/skills`;
  if (!existsSync(join(root, skillsDir))) continue;
  for (const entry of readdirSync(join(root, skillsDir), { withFileTypes: true })) {
    const dir = `${skillsDir}/${entry.name}`;
    if (entry.isDirectory() && !declaredDirs.has(dir) && importedFrom(dir)) undeclared.push(dir);
  }
}

const missing = [];
const problems = [];
for (const entry of declared) {
  if (!existsSync(join(root, entry.dir))) {
    missing.push(entry);
    continue;
  }
  const actual = importedFrom(entry.dir);
  if (!actual) {
    problems.push(`${entry.dir} exists but was not imported; sources.yaml expects ${entry.repo}`);
  } else if (key(actual.repo, actual.path) !== key(entry.repo, entry.path)) {
    problems.push(
      `${entry.dir} was imported from ${actual.repo} (${actual.path}); sources.yaml expects ${entry.repo} (${entry.path})`,
    );
  } else if ((actual.pinned ?? "") !== String(entry.ref ?? "")) {
    problems.push(
      `${entry.dir} is ${actual.pinned ? `pinned to ${actual.pinned}` : "not pinned"}; sources.yaml expects ${entry.ref ? `ref ${entry.ref}` : "no ref"}. Delete the directory and run: mise run sync`,
    );
  }
}

const licenseFile = (repo) => `licenses/${repo.replace("/", "-")}.txt`;
const missingLicenses = [...new Set(declared.map((entry) => entry.repo))].filter(
  (repo) => !existsSync(join(root, licenseFile(repo))),
);

if (check) {
  for (const entry of missing) problems.push(`${entry.dir} is declared but not imported`);
  for (const dir of undeclared) problems.push(`${dir} is imported but not declared in sources.yaml`);
  for (const repo of missingLicenses) problems.push(`${licenseFile(repo)} is missing`);
  if (problems.length > 0) problems.push("run: mise run sync (add --prune to delete undeclared imports)");
} else {
  for (const entry of missing) {
    console.log(`import  ${entry.dir} <- ${entry.repo}`);
    mkdirSync(join(root, dirname(entry.dir)), { recursive: true });
    const pin = entry.ref ? ["--pin", String(entry.ref)] : [];
    execFileSync(
      gh,
      ["skill", "install", entry.repo, `${entry.path}/SKILL.md`, "--dir", dirname(entry.dir), ...pin],
      { cwd: root, stdio: ["ignore", "ignore", "inherit"] },
    );
  }
  for (const repo of missingLicenses) {
    try {
      const encoded = execFileSync(gh, ["api", `repos/${repo}/license`, "--jq", ".content"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      mkdirSync(join(root, "licenses"), { recursive: true });
      writeFileSync(join(root, licenseFile(repo)), Buffer.from(encoded, "base64"));
      console.log(`license ${licenseFile(repo)}`);
    } catch {
      problems.push(`${repo} has no license file GitHub can find; add ${licenseFile(repo)} by hand`);
    }
  }
  for (const dir of undeclared) {
    if (prune) {
      rmSync(join(root, dir), { recursive: true });
      console.log(`prune   ${dir}`);
    } else {
      problems.push(`${dir} is imported but not declared in sources.yaml; declare it or rerun with --prune`);
    }
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`error: ${problem}`);
  process.exit(1);
}
