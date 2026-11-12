// Loads sources.yaml and flattens its import declarations.

import { execFileSync } from "node:child_process";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function loadSources() {
  const json = execFileSync(join(root, "scripts/yq.sh"), ["-o=json", join(root, "sources.yaml")], {
    encoding: "utf8",
  });
  const sources = JSON.parse(json);
  sources.plugins ??= [];
  return sources;
}

// One record per declared imported skill.
export function declaredImports(sources) {
  const imports = [];
  for (const plugin of sources.plugins) {
    for (const source of plugin.imports ?? []) {
      for (const path of source.skills ?? []) {
        imports.push({
          plugin: plugin.name,
          repo: source.repo,
          license: source.license,
          ref: source.ref,
          path,
          dir: `plugins/${plugin.name}/skills/${basename(path)}`,
        });
      }
    }
  }
  return imports;
}
