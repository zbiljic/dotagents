// Shared helpers: the sets declared in sets.json and the skills each one holds.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const config = JSON.parse(readFileSync(join(root, "sets.json"), "utf8"));
export const setNames = Object.keys(config.sets);

export const setDir = (set) => `skills/${set}`;
export const lockPath = (set) => join(root, setDir(set), "skills-lock.json");
export const licenseFile = (source) => `licenses/${source.replace("/", "-")}.txt`;

// Third-party skills of a set, keyed by skill name. Empty for a set of own skills only.
export function lockedSkills(set) {
  if (!existsSync(lockPath(set))) return {};
  return JSON.parse(readFileSync(lockPath(set), "utf8")).skills ?? {};
}

// Names of the skill directories in a set, own and third-party.
export function skillsIn(set) {
  const dir = join(root, setDir(set));
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(dir, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();
}
