# dev-ffmpeg-toolkit

A developer-friendly FFmpeg toolkit with a CLI and JavaScript API. The prototype supports media inspection and format conversion.

## Requirements

- Node.js 20 or newer
- npm

FFmpeg and FFprobe binaries are provided by the package dependencies.

## Try the CLI

```sh
npm install
npm run build
node dist/cli.js info ./video.mp4
node dist/cli.js convert ./video.mov ./video.mp4
```

Use `--overwrite` to replace an existing output file. By default, FFmpeg refuses to overwrite it.

## JavaScript API

```ts
import { convert, inspect } from "dev-ffmpeg-toolkit";

const metadata = await inspect("input.mp4");
console.log(metadata.format.duration);

await convert({ input: "input.mov", output: "output.mp4" });
```

Conversion options accept FFmpeg arguments as an array:

```ts
await convert({
  input: "input.mov",
  output: "output.mp4",
  args: ["-c:v", "libx264", "-crf", "23", "-c:a", "aac"]
});
```

## Prototype roadmap

1. Package setup, inspection, and conversion
2. Compression and audio extraction presets
3. Trimming, progress events, and stronger error reporting
4. Automated tests, platform checks, and publish preparation

## License

MIT
