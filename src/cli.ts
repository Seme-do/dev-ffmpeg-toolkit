#!/usr/bin/env node
import { compress, convert, extractAudio, inspect, trim, type CompressionPreset } from "./index.js";

function usage(): never {
  console.error("Usage:\n  dev-ffmpeg info <input>\n  dev-ffmpeg convert <input> <output> [--overwrite]\n  dev-ffmpeg compress <input> <output> [--preset small|balanced|high-quality] [--overwrite]\n  dev-ffmpeg extract-audio <input> <output> [--overwrite]\n  dev-ffmpeg trim <input> <output> --start <seconds|HH:MM:SS> --duration <seconds|HH:MM:SS> [--accurate] [--overwrite]");
  process.exit(2);
}

function reportProgress(fraction: number): void {
  process.stderr.write(`\rProgress: ${Math.round(fraction * 100)}%`);
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  if (command === "info" && args.length === 1) {
    console.log(JSON.stringify(await inspect(args[0]!), null, 2));
    return;
  }
  if (command === "convert" && args.length >= 2) {
    const overwrite = args.includes("--overwrite");
    const positional = args.filter((arg) => arg !== "--overwrite");
    await convert({ input: positional[0]!, output: positional[1]!, overwrite, onProgress: reportProgress });
    process.stderr.write("\n");
    console.log(`Created ${positional[1]}`);
    return;
  }
  if (command === "compress" && args.length >= 2) {
    const overwrite = args.includes("--overwrite");
    const presetIndex = args.indexOf("--preset");
    const presetValue = presetIndex >= 0 ? args[presetIndex + 1] : undefined;
    if (presetIndex >= 0 && (!presetValue || presetValue.startsWith("--"))) {
      throw new Error("Missing value for --preset. Choose small, balanced, or high-quality.");
    }
    const preset = presetValue as CompressionPreset | undefined;
    const positional = args.filter((arg, index) => arg !== "--overwrite" && index !== presetIndex && index !== presetIndex + 1);
    if (preset && !["small", "balanced", "high-quality"].includes(preset)) {
      throw new Error(`Unknown preset: ${preset}. Choose small, balanced, or high-quality.`);
    }
    await compress({ input: positional[0]!, output: positional[1]!, overwrite, preset, onProgress: reportProgress });
    process.stderr.write("\n");
    console.log(`Created compressed file ${positional[1]}`);
    return;
  }
  if (command === "extract-audio" && args.length >= 2) {
    const overwrite = args.includes("--overwrite");
    const positional = args.filter((arg) => arg !== "--overwrite");
    await extractAudio({ input: positional[0]!, output: positional[1]!, overwrite });
    console.log(`Created audio file ${positional[1]}`);
    return;
  }
  if (command === "trim" && args.length >= 2) {
    const overwrite = args.includes("--overwrite");
    const accurate = args.includes("--accurate");
    const startIndex = args.indexOf("--start");
    const durationIndex = args.indexOf("--duration");
    const start = startIndex >= 0 ? args[startIndex + 1] : undefined;
    const duration = durationIndex >= 0 ? args[durationIndex + 1] : undefined;
    if (start === undefined || duration === undefined) {
      throw new Error("Trim requires --start and --duration. Example: --start 00:00:10 --duration 00:00:20.");
    }
    const positional = args.filter((arg, index) => !["--overwrite", "--accurate", "--start", start, "--duration", duration].includes(arg));
    await trim({ input: positional[0]!, output: positional[1]!, start, duration, accurate, overwrite, onProgress: reportProgress });
    process.stderr.write("\n");
    console.log(`Created trimmed video ${positional[1]}`);
    return;
  }
  usage();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
