// compress_video.ts
// Usage: deno run --allow-run compress_video.ts video.mp4 50
import { basename, dirname, join } from "https://deno.land/std@0.212.0/path/mod.ts";

let inputFile: string;
let targetSizeMB: number;

if (Deno.args.length < 1) {
  console.log("No input file provided.");
  Deno.exit(1);
} else {
  inputFile = Deno.args[0];
}

if (Deno.args.length < 2) {
  // Ask user for target size
  const buf = new Uint8Array(1024);
  console.log("Enter target size in MB (e.g., 9): ");
  const n = <number>await Deno.stdin.read(buf);
  const input = new TextDecoder().decode(buf.subarray(0, n)).trim();
  targetSizeMB = parseFloat(input);
} else {
  targetSizeMB = parseFloat(Deno.args[1]);
}

const filename = basename(inputFile); // e.g., video.mp4
const folder = dirname(inputFile);    // e.g., C:\Users\blake\Downloads
const outputFile = join(folder, `compressed_${filename}`); // safe path

if (isNaN(targetSizeMB) || targetSizeMB <= 0) {
  console.log("Target size must be a positive number (MB).");
  Deno.exit(1);
}

// Step 1: Get video duration via ffprobe
const ffprobe = Deno.run({
  cmd: [
    "ffprobe",
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=nokey=1:noprint_wrappers=1",
    inputFile,
  ],
  stdout: "piped",
  stderr: "piped",
});

const ffprobeOutput = new TextDecoder().decode(await ffprobe.output());
ffprobe.close();

const duration = parseFloat(ffprobeOutput.trim());
if (isNaN(duration) || duration <= 0) {
  console.error("Failed to read video duration from ffprobe.");
  Deno.exit(1);
}

console.log(`Duration: ${duration.toFixed(2)}s`);

// Step 2: Calculate video bitrate
const targetBits = targetSizeMB * 1024 * 1024 * 8; // MB -> bits
const audioBitrate = 128_000; // 128 kbps for audio
const videoBitrate = Math.floor(targetBits / duration - audioBitrate);

console.log(`Target video bitrate: ${videoBitrate} bps`);

const passLog = join(Deno.env.get("TEMP") || "C:\\Temp", "ffmpeg_passlog");

// Step 3: Run ffmpeg 2-pass encoding
console.log("Running first pass...");
let ffmpeg = Deno.run({
  cmd: [
    "ffmpeg",
    "-y",
    "-i",
    inputFile,
    "-c:v",
    "libx264",
    "-b:v",
    `${videoBitrate}`,
    "-pass", "1",
    "-passlogfile", passLog,
    "-an",
    "-f",
    "mp4",
    "NUL",
  ],
});
await ffmpeg.status();

console.log("Running second pass...");
ffmpeg = Deno.run({
  cmd: [
    "ffmpeg",
    "-i",
    inputFile,
    "-c:v",
    "libx264",
    "-b:v",
    `${videoBitrate}`,
    "-pass", "2",
    "-passlogfile", passLog,
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    outputFile,
  ],
});
await ffmpeg.status();

console.log(`Done! Output saved as ${outputFile}`);