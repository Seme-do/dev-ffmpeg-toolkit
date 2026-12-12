import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import { existsSync } from "node:fs";
import ffmpegPath from "ffmpeg-static";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffprobePath = (require("ffprobe-static") as { path: string }).path;

export async function runProcess(command: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => { stdout += chunk; });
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
