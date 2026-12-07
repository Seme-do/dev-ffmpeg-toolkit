#!/usr/bin/env node
import { convert, inspect } from "./index.js";

function usage(): never {
  console.error("Usage:\n  dev-ffmpeg info <input>\n  dev-ffmpeg convert <input> <output> [--overwrite]");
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
  usage();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
