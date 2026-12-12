import { assertInput, getFfmpegPath, getFfprobePath, runProcess } from "./process.js";

export interface MediaInfo {
  format: { filename?: string; format_name?: string; duration?: string; size?: string };
  streams: Array<{ codec_type?: string; codec_name?: string; width?: number; height?: number; sample_rate?: string }>;
}

export interface ConvertOptions {
  input: string;
  output: string;
  /** Additional FFmpeg arguments, inserted before the output path. */
  args?: string[];
  overwrite?: boolean;
}

export type CompressionPreset = "small" | "balanced" | "high-quality";

export interface CompressOptions {
  input: string;
  output: string;
  preset?: CompressionPreset;
  overwrite?: boolean;
}

export interface ExtractAudioOptions {
  input: string;
  output: string;
  overwrite?: boolean;
}

export async function inspect(input: string): Promise<MediaInfo> {
  await assertInput(input);
  const result = await runProcess(getFfprobePath(), ["-v", "error", "-show_format", "-show_streams", "-of", "json", input]);
  return JSON.parse(result) as MediaInfo;
}

export async function convert(options: ConvertOptions): Promise<void> {
  await assertInput(options.input);
  const overwriteArgs = options.overwrite ? ["-y"] : ["-n"];
  await runProcess(getFfmpegPath(), ["-hide_banner", ...overwriteArgs, "-i", options.input, ...(options.args ?? []), options.output]);
}

const compressionSettings: Record<CompressionPreset, string> = {
  small: "32",
  balanced: "26",
  "high-quality": "20"
};

export async function compress(options: CompressOptions): Promise<void> {
  const crf = compressionSettings[options.preset ?? "balanced"];
  await convert({
    input: options.input,
    output: options.output,
    overwrite: options.overwrite,
    args: ["-c:v", "libx264", "-preset", "medium", "-crf", crf, "-c:a", "aac", "-b:a", "128k"]
  });
}

export async function extractAudio(options: ExtractAudioOptions): Promise<void> {
  await assertInput(options.input);
  const overwriteArgs = options.overwrite ? ["-y"] : ["-n"];
  await runProcess(getFfmpegPath(), [
    "-hide_banner", ...overwriteArgs, "-i", options.input,
    "-vn", "-map", "0:a:0", "-c:a", "copy", options.output
  ]);
}
