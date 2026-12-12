import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { after, before, describe, it } from "node:test";
import { compress, convert, extractAudio, inspect, trim } from "../src/index.js";
import { getFfmpegPath } from "../src/process.js";

const execFileAsync = promisify(execFile);
const ffmpeg = getFfmpegPath();
let ffmpegAvailable = false;
let directory = "";
let input = "";

try {
  await execFileAsync(ffmpeg, ["-version"]);
  ffmpegAvailable = true;
} catch {
  ffmpegAvailable = false;
}

describe("media operations", { skip: !ffmpegAvailable && "FFmpeg is not installed or available on PATH" }, () => {
  before(async () => {
    directory = await mkdtemp(join(tmpdir(), "dev-ffmpeg-toolkit-"));
    input = join(directory, "sample.mp4");
    await execFileAsync(ffmpeg, [
      "-hide_banner", "-loglevel", "error", "-y",
      "-f", "lavfi", "-i", "testsrc=size=160x120:rate=10:duration=2",
      "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
      "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", input
    ]);
  });

  after(async () => {
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it("converts media and reports progress", async () => {
    const output = join(directory, "converted.mkv");
    const progress: number[] = [];
    await convert({ input, output, args: ["-c", "copy"], onProgress: (value) => progress.push(value) });
    assert.ok((await stat(output)).size > 0);
    assert.ok(progress.some((value) => value > 0));
  });

  it("compresses video into a playable output", async () => {
    const output = join(directory, "compressed.mp4");
    await compress({ input, output, preset: "small" });
    const info = await inspect(output);
    assert.ok(info.streams.some((stream) => stream.codec_type === "video"));
  });

  it("extracts audio without a video stream", async () => {
    const output = join(directory, "audio.m4a");
    await extractAudio({ input, output });
    const info = await inspect(output);
    assert.ok(info.streams.some((stream) => stream.codec_type === "audio"));
    assert.ok(!info.streams.some((stream) => stream.codec_type === "video"));
  });

  it("trims media to a shorter duration", async () => {
    const output = join(directory, "trimmed.mp4");
    await trim({ input, output, start: 0.2, duration: 0.8, accurate: true });
    const info = await inspect(output);
    assert.ok(Number(info.format.duration) > 0);
    assert.ok(Number(info.format.duration) < 1.5);
  });
});
