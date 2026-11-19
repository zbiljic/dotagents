#!/usr/bin/env node
// Keeps the third-party skills copied into skills/<set>/ in step with each set's
// skills-lock.json, which records the source repository and commit of every copy.
//
// Usage: node scripts/vendor.mjs <command> [args]
//   sync   [set...]                    copy every locked skill in at its locked commit
//   check  [set...]                    change nothing; exit 1 if a copy differs from its lock
//   update [set...]                    move locked skills to their latest upstream commit
//   add    <set> <owner/repo> <skill>...   copy new skills in and lock them
//
// Every command but check also regenerates the manifests and THIRD_PARTY_NOTICES.md.
//
// Each command restores the set into a temporary project with `npx skills`, so the copies
// are exactly what `npx skills add` would install from the source repository.

import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { licenseFile, lockedSkills, lockPath, root, setDir, setNames } from "./sets.mjs";

const [command, ...args] = process.argv.slice(2);
const problems = [];

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function skills(cwd, ...cliArgs) {
  const result = spawnSync("npx", ["-y", "skills", ...cliArgs], { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    fail(`npx skills ${cliArgs.join(" ")} failed\n${result.stdout}${result.stderr}`);
  }
}

// Relative path -> content of every file under dir.
function tree(dir) {
  const files = new Map();
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    files.set(relative(dir, path), readFileSync(path));
  }
  return files;
}

function sameTree(a, b) {
  const left = tree(a);
  const right = tree(b);
  if (left.size !== right.size) return false;
  for (const [path, content] of left) {
    if (!right.has(path) || !content.equals(right.get(path))) return false;
  }
  return true;
}

function run(set, mode, addArgs = []) {
  const before = lockedSkills(set);
  if (mode !== "add" && Object.keys(before).length === 0) return;

  const project = mkdtempSync(join(tmpdir(), `vendor-${set}-`));
  try {
    if (Object.keys(before).length > 0) {
      cpSync(lockPath(set), join(project, "skills-lock.json"));
      const frozen = mode === "sync" || mode === "check" ? ["--frozen-lockfile"] : [];
      skills(project, "install", "-a", "claude-code", ...frozen);
    }
    if (mode === "update") skills(project, "update", "-p", "-y");
    if (mode === "add") {
      const [repo, ...names] = addArgs;
      skills(project, "add", repo, "-y", "-a", "claude-code", ...names.flatMap((name) => ["-s", name]));
    }

    const lockText = readFileSync(join(project, "skills-lock.json"), "utf8");
    const after = JSON.parse(lockText).skills;

    for (const [name, entry] of Object.entries(after)) {
      // `install` restores into .agents/skills; `add` for one agent may use that agent's directory.
      const source = [".agents/skills", ".claude/skills"]
        .map((dir) => join(project, dir, name))
        .find((dir) => existsSync(join(dir, "SKILL.md")));
      if (!source) fail(`npx skills did not install ${name} from ${entry.source}`);
      const target = join(root, setDir(set), name);
      const label = `${setDir(set)}/${name}`;
      if (!before[name] && existsSync(target)) {
        fail(`${label} already exists and is not a locked copy; remove or rename it first`);
      }
      if (sameTree(source, target)) continue;
      if (mode === "check") {
        problems.push(
          `${label} ${existsSync(target) ? "differs from" : "is missing; expected"} ${entry.source} at ${entry.commit}`,
        );
        continue;
      }
      rmSync(target, { recursive: true, force: true });
      cpSync(source, target, { recursive: true });
      const moved = before[name] && before[name].commit !== entry.commit ? ` (was ${before[name].commit.slice(0, 7)})` : "";
      console.log(`copy    ${label} <- ${entry.source}@${entry.commit.slice(0, 7)}${moved}`);
    }

    if (mode === "update" || mode === "add") {
      mkdirSync(join(root, setDir(set)), { recursive: true });
      writeFileSync(lockPath(set), lockText);
    }

    for (const source of new Set(Object.values(after).map((entry) => entry.source))) {
      if (existsSync(join(root, licenseFile(source)))) continue;
      if (mode === "check") {
        problems.push(`${licenseFile(source)} is missing`);
        continue;
      }
      try {
        const encoded = execFileSync("gh", ["api", `repos/${source}/license`, "--jq", ".content"], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        });
        mkdirSync(join(root, "licenses"), { recursive: true });
        writeFileSync(join(root, licenseFile(source)), Buffer.from(encoded, "base64"));
        console.log(`license ${licenseFile(source)}`);
      } catch {
        problems.push(`could not fetch the license of ${source}; add ${licenseFile(source)} by hand`);
      }
    }
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

function chosenSets(names) {
  const unknown = names.filter((name) => !setNames.includes(name));
  if (unknown.length > 0) fail(`unknown set: ${unknown.join(", ")}; sets.json declares ${setNames.join(", ")}`);
  return names.length > 0 ? names : setNames;
}

if (command === "sync" || command === "check" || command === "update") {
  for (const set of chosenSets(args)) run(set, command);
} else if (command === "add" && args.length >= 3) {
  const [set, ...rest] = args;
  run(chosenSets([set])[0], "add", rest);
} else {
  fail("usage: vendor.mjs sync|check|update [set...] | add <set> <owner/repo> <skill>...");
}

// New or moved copies change the plugin manifests and the notices.
if (command !== "check") {
  const generated = spawnSync(process.execPath, [join(root, "scripts/gen-manifests.mjs")], { stdio: "inherit" });
  if (generated.status !== 0) process.exit(generated.status ?? 1);
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`error: ${problem}`);
  if (command === "check") console.error("run: mise run sets:sync");
  process.exit(1);
}
