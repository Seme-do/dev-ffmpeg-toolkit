import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { describe, it } from "node:test";

describe("CLI usage", () => {
  it("prints help and exits with an error for an unknown command", () => {
    const result = spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts", "unknown"], {
      encoding: "utf8"
    });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage:/);
    assert.match(result.stderr, /extract-audio/);
  });

  it("explains when trim options are missing", () => {
    const result = spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts", "trim", "in.mp4", "out.mp4"], {
      encoding: "utf8"
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Trim requires --start and --duration/);
  });

  it("explains an invalid compression preset", () => {
    const result = spawnSync(process.execPath, ["--import", "tsx", "src/cli.ts", "compress", "in.mp4", "out.mp4", "--preset", "fast"], {
      encoding: "utf8"
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Unknown preset: fast/);
  });
});
