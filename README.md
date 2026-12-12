# dev-ffmpeg-toolkit

A developer-friendly FFmpeg toolkit with a CLI and JavaScript API. The prototype supports media inspection, format conversion, video compression, audio extraction, and trimming.

## Requirements

- Node.js 20 or newer
- npm

The package uses bundled FFmpeg and FFprobe binaries when they are available. If an install cannot fetch those binaries for your platform, install FFmpeg separately and make `ffmpeg` and `ffprobe` available on `PATH`.

## Use the CLI from a clone

```sh
npm install
npm run build
npm link
```

After linking, `dev-ffmpeg` is available from any terminal directory:

```sh
dev-ffmpeg info "C:/Users/you/Videos/input.mp4"
dev-ffmpeg convert "C:/Users/you/Videos/input.mov" "C:/Users/you/Videos/output.mp4"
dev-ffmpeg compress "C:/Users/you/Videos/input.mp4" "C:/Users/you/Videos/small.mp4" --preset balanced
dev-ffmpeg extract-audio "C:/Users/you/Videos/input.mp4" "C:/Users/you/Music/audio.m4a"
dev-ffmpeg trim "C:/Users/you/Videos/input.mp4" "C:/Users/you/Videos/clip.mp4" --start 00:00:10 --duration 00:00:20
```

You can also run the CLI from the repository without linking it, using `npm run cli -- compress <input> <output> --preset balanced`. Input and output can be absolute paths in any folders the user can access. Use `--overwrite` to replace an existing output file; otherwise FFmpeg refuses to overwrite it.

Conversion, compression, and trimming display an estimated media-time progress percentage in the CLI. JavaScript API calls can receive the same updates through an `onProgress` callback with values from `0` to `1`.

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

## Development checks

Run the automated checks with `npm test`. The tests cover missing input handling, trim argument validation, and invalid CLI commands.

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
