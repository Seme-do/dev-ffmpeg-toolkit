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
  onProgress?: (fraction: number) => void;
}

export type CompressionPreset = "small" | "balanced" | "high-quality";

export interface CompressOptions {
  input: string;
  output: string;
  preset?: CompressionPreset;
  overwrite?: boolean;
  onProgress?: (fraction: number) => void;
}

export interface ExtractAudioOptions {
  input: string;
  output: string;
  overwrite?: boolean;
}

export interface TrimOptions {
  input: string;
  output: string;
  start: number | string;
  duration: number | string;
  accurate?: boolean;
  overwrite?: boolean;
  onProgress?: (fraction: number) => void;
}

function toSeconds(value: number | string, name: string): number {
  let seconds: number;
  if (typeof value === "number" || /^\d+(?:\.\d+)?$/.test(value)) {
    seconds = Number(value);
  } else {
    const match = /^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/.exec(value);
    if (!match) throw new Error(`${name} must be seconds or a timestamp such as 00:00:10.`);
    const hours = Number(match[1] ?? 0);
    const minutes = Number(match[2]);
    const remainder = Number(match[3]);
    if (minutes > 59 || remainder >= 60) throw new Error(`${name} timestamp has invalid minutes or seconds.`);
    seconds = hours * 3600 + minutes * 60 + remainder;
  }
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new Error(`${name} must be a non-negative number of seconds or a timestamp such as 00:00:10.`);
  }
  return seconds;
}

export async function inspect(input: string): Promise<MediaInfo> {
  await assertInput(input);
  const result = await runProcess(getFfprobePath(), ["-v", "error", "-show_format", "-show_streams", "-of", "json", input]);
  return JSON.parse(result) as MediaInfo;
}

export async function convert(options: ConvertOptions): Promise<void> {
  await assertInput(options.input);
  const duration = Number((await inspect(options.input)).format.duration);
  const overwriteArgs = options.overwrite ? ["-y"] : ["-n"];
  await runProcess(getFfmpegPath(), ["-hide_banner", "-progress", "pipe:1", "-nostats", ...overwriteArgs, "-i", options.input, ...(options.args ?? []), options.output], options.onProgress, duration);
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
    onProgress: options.onProgress,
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

export async function trim(options: TrimOptions): Promise<void> {
  const start = toSeconds(options.start, "Start");
  const duration = toSeconds(options.duration, "Duration");
  if (duration <= 0) throw new Error("Duration must be greater than zero.");
  await assertInput(options.input);
  const overwriteArgs = options.overwrite ? ["-y"] : ["-n"];
  const trimArgs = options.accurate
    ? ["-i", options.input, "-ss", String(start), "-t", String(duration), "-c:v", "libx264", "-c:a", "aac"]
    : ["-ss", String(start), "-i", options.input, "-t", String(duration), "-c", "copy"];
  await runProcess(getFfmpegPath(), ["-hide_banner", "-progress", "pipe:1", "-nostats", ...overwriteArgs, ...trimArgs, options.output], options.onProgress, duration);
}
