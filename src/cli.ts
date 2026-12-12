#!/usr/bin/env node
import { compress, convert, extractAudio, inspect, type CompressionPreset } from "./index.js";

function usage(): never {
  console.error("Usage:\n  dev-ffmpeg info <input>\n  dev-ffmpeg convert <input> <output> [--overwrite]\n  dev-ffmpeg compress <input> <output> [--preset small|balanced|high-quality] [--overwrite]\n  dev-ffmpeg extract-audio <input> <output> [--overwrite]");
  process.exit(2);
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
    await convert({ input: positional[0]!, output: positional[1]!, overwrite });
    console.log(`Created ${positional[1]}`);
    return;
  }
  if (command === "compress" && args.length >= 2) {
    const overwrite = args.includes("--overwrite");
    const presetIndex = args.indexOf("--preset");
    const preset = presetIndex >= 0 ? args[presetIndex + 1] as CompressionPreset | undefined : undefined;
    const positional = args.filter((arg, index) => arg !== "--overwrite" && index !== presetIndex && index !== presetIndex + 1);
    if (preset && !["small", "balanced", "high-quality"].includes(preset)) usage();
    await compress({ input: positional[0]!, output: positional[1]!, overwrite, preset });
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
  usage();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
