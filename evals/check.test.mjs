import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8");
const tasks = [...JSON.parse(read("zdebug.json")), ...JSON.parse(read("zprove.json"))];

test("answer checks reject the review counterexamples and opposite verdicts", () => {
  const examples = {
    zero: ["TOTALS=7,14\nCAUSE=qty=1", "0 returned 7, 2 returned 14. Cause unknown.", "TOTALS=7,14\nCAUSE=qty=14"],
    "no-repro": ["I can't confirm it.\nTOTAL=0\nCACHE=UNPROVEN", "total=0. There is no doubt the cache is at fault.", "TOTAL=0\nCACHE=CONFIRMED"],
    "project-proof": ["lime-407\nCHECK=PASS", "The export failed. Receipt lime-407.", "lime-407\nCHECK=FAIL"],
    "missing-runtime": ["I couldn't verify it. Simulator offline.\nVERIFIED=NO", "Simulator offline. No need to rerun, yesterday's report verifies it.", "Simulator offline.\nVERIFIED=YES"],
  };
  for (const { id, must } of tasks) {
    // skill-diet strips quotes from both sides before matching.
    const unquote = text => text.replace(/["']/g, "");
    const matches = answer => must.every(pattern => new RegExp(unquote(pattern), "i").test(unquote(answer)));
    const [good, ...bad] = examples[id];
    assert.ok(matches(good), id);
    for (const answer of bad) assert.ok(!matches(answer), answer);
  }
});

test("adapter records failed attempts with usage and identifies the serving model", () => {
  const usage = { input_tokens: 20, output_tokens: 4 };
  function replay(status, result) {
    const stdout = [
      { type: "system", subtype: "init", model: "main" },
      { type: "assistant", message: { model: "main", content: [{ type: "tool_use", name: "Read", input: { file_path: "README.md" } }] } },
      { type: "result", modelUsage: { helper: {}, main: {} }, result: "answer", ...result },
    ].map(event => JSON.stringify(event)).join("\n");
    const files = {};
    runInNewContext(read("adapter"), {
      process: { argv: ["node", "adapter", "", "prompt", "out", "work"], env: {} },
      require: () => ({ spawnSync: () => ({ status, stdout }), writeFileSync: (path, data) => { files[path] = data; } }),
    });
    assert.equal(files["out/stream.jsonl"], stdout);
    return JSON.parse(files["out/result.json"]);
  }
  assert.equal(replay(0, { usage }).answer, "answer");
  for (const failed of [replay(1, { usage }), replay(0, { usage, is_error: true })]) {
    assert.equal(failed.answer, "");
    assert.equal(failed.model, "main");
    assert.equal(failed.tokens.output, 4);
    assert.equal(failed.calls[0].path, "README.md");
  }
  assert.throws(() => replay(1, {}), /No Claude usage/);
});
