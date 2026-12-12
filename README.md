# dev-ffmpeg-toolkit

A developer-friendly FFmpeg toolkit with a CLI and JavaScript API. The prototype supports media inspection, format conversion, video compression, audio extraction, and trimming.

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
node dist/cli.js compress ./video.mp4 ./video-small.mp4 --preset balanced
node dist/cli.js extract-audio ./video.mp4 ./audio.m4a
node dist/cli.js trim ./video.mp4 ./clip.mp4 --start 00:00:10 --duration 00:00:20
```

Use `--overwrite` to replace an existing output file. By default, FFmpeg refuses to overwrite it.

## JavaScript API

```ts
import { compress, convert, extractAudio, inspect, trim } from "dev-ffmpeg-toolkit";

const metadata = await inspect("input.mp4");
console.log(metadata.format.duration);

await convert({ input: "input.mov", output: "output.mp4" });

await compress({ input: "input.mp4", output: "smaller.mp4", preset: "balanced" });

await extractAudio({ input: "input.mp4", output: "audio.m4a" });

await trim({ input: "input.mp4", output: "clip.mp4", start: "00:00:10", duration: 20 });
```

Trimming uses fast stream copy by default, so the cut may align to a nearby keyframe. Add `--accurate` in the CLI or `accurate: true` in the API to re-encode for more precise cut points.

Audio extraction selects the first audio stream and copies it without re-encoding. Choose an output extension/container compatible with the source audio codec; for example, use `.m4a` when extracting AAC audio, or convert to MP3 by using the general `convert` API with audio codec arguments.

Compression presets are `small` (more compression), `balanced` (default), and `high-quality` (less compression). Compression uses H.264 video and AAC audio.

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
2. Progress events and stronger error reporting
3. Additional audio conversion presets
4. Automated tests, platform checks, and publish preparation

## License

MIT
