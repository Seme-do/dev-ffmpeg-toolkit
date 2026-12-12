import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compress, convert, extractAudio, inspect, trim } from "../src/index.js";

const missingInput = "./tests/does-not-exist.mp4";

describe("input validation", () => {
  it("reports a missing file when inspecting media", async () => {
    await assert.rejects(inspect(missingInput), /Input file not found/);
  });

  it("rejects conversion when the input is missing", async () => {
    await assert.rejects(convert({ input: missingInput, output: "out.mp4" }), /Input file not found/);
  });

  it("rejects compression when the input is missing", async () => {
    await assert.rejects(compress({ input: missingInput, output: "out.mp4" }), /Input file not found/);
  });

  it("rejects audio extraction when the input is missing", async () => {
    await assert.rejects(extractAudio({ input: missingInput, output: "out.m4a" }), /Input file not found/);
  });
});

describe("trim validation", () => {
  it("rejects invalid timestamps before accessing the input", async () => {
    await assert.rejects(trim({ input: missingInput, output: "clip.mp4", start: "invalid", duration: 10 }), /Start must be/);
  });

  it("rejects zero duration", async () => {
    await assert.rejects(trim({ input: missingInput, output: "clip.mp4", start: 0, duration: 0 }), /Duration must be greater than zero/);
  });

  it("rejects negative duration", async () => {
    await assert.rejects(trim({ input: missingInput, output: "clip.mp4", start: 0, duration: -1 }), /Duration must be/);
  });

  it("rejects out-of-range timestamp fields", async () => {
    await assert.rejects(trim({ input: missingInput, output: "clip.mp4", start: "00:99:10", duration: 10 }), /invalid minutes or seconds/);
  });
});
