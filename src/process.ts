import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import { existsSync } from "node:fs";
import ffmpegPath from "ffmpeg-static";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffprobePath = (require("ffprobe-static") as { path: string }).path;

export async function runProcess(command: string, args: string[], onProgress?: (fraction: number) => void, durationSeconds?: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    let progressBuffer = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
      stdout += chunk;
      if (!onProgress || !durationSeconds) return;
      progressBuffer += chunk;
      const lines = progressBuffer.split(/\r?\n/);
      progressBuffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("out_time_us=")) {
          const processed = Number(line.slice(12)) / 1_000_000;
          if (Number.isFinite(processed)) onProgress(Math.min(1, processed / durationSeconds));
        }
      }
    });
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolve(stdout) : reject(new Error(stderr.trim() || `Process exited with code ${code}`)));
  });
}

export async function assertInput(path: string): Promise<void> {
  try { await access(path); } catch { throw new Error(`Input file not found: ${path}`); }
}

export function getFfmpegPath(): string {
  const path = ffmpegPath as unknown as string | null;
  return path && existsSync(path) ? path : "ffmpeg";
}

export function getFfprobePath(): string {
  return ffprobePath && existsSync(ffprobePath) ? ffprobePath : "ffprobe";
}
