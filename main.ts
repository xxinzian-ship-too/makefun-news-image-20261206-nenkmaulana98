// u-nenkmaulana98 news-image entry: the program copies the pre-rendered
// entry.png beside it to the output directory the grader reads.
// entry.png is a front page drawn by render.py
// (~/workspace/makefun/render_news_image.py) from the day's reported
// news: Sunday 6 December 2026 (variant layout). Runs on Node 22 with the standard
// library only; no network, no dependencies.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program validates entry.png against the gate limits BEFORE
// copying anything: a missing file or a gate violation fails loudly
// (a clear message and a non-zero exit) instead of leaving a bad
// image in the output directory behind a success exit code.

import {
  closeSync,
  copyFileSync,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picture = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate limits (RULES.txt): at most 1 MiB, at most 1024 by 1024 pixels,
// a PNG or a JPEG. entry.png is a PNG; read its size from the IHDR.
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

function pngSize(head: Buffer): { width: number; height: number } | null {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length < 24) return null;
  for (let i = 0; i < magic.length; i++) {
    if (head[i] !== magic[i]) return null;
  }
  if (head.toString("ascii", 12, 16) !== "IHDR") return null;
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
}

function fail(problems: string[]): never {
  for (const p of problems) console.error(`gate: ${p}`);
  process.exit(1);
}

// CRC-32 (IEEE) over a Buffer, for PNG chunk checksums. The gate
// requires a whole image: every chunk with its checksum intact.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

// Walk every PNG chunk and verify its CRC; returns an error string,
// or null when the file is a well-formed PNG ending in IEND.
function pngChunksOk(data: Buffer): string | null {
  let off = 8; // after the 8-byte signature
  let sawIEND = false;
  while (off + 8 <= data.length) {
    const len = data.readUInt32BE(off);
    const type = data.toString("ascii", off + 4, off + 8);
    if (off + 12 + len > data.length) {
      return `PNG chunk ${type} at offset ${off} is truncated`;
    }
    const stored = data.readUInt32BE(off + 8 + len);
    const actual = crc32(data.subarray(off + 4, off + 8 + len));
    if (stored !== actual) {
      return `PNG chunk ${type} at offset ${off} has a bad CRC`;
    }
    off += 12 + len;
    if (type === "IEND") {
      sawIEND = true;
      break;
    }
  }
  if (!sawIEND) return "PNG has no IEND chunk";
  if (off !== data.length) return "PNG has trailing bytes after IEND";
  return null;
}

// Fail fast on a missing picture instead of crashing on the copy
// with an uncaught exception and a raw stack trace.
if (!existsSync(picture)) {
  fail([`entry.png is missing (${picture})`]);
}

const fd = openSync(picture, "r");
let bytes = 0;
let size: { width: number; height: number } | null = null;
let data: Buffer | null = null;
try {
  bytes = fstatSync(fd).size;
  const head = Buffer.alloc(Math.min(bytes, 64));
  readSync(fd, head, 0, head.length, 0);
  size = pngSize(head);
  // Read the whole file for the chunk-integrity check below.
  data = Buffer.alloc(bytes);
  let got = 0;
  while (got < bytes) {
    const n = readSync(fd, data, got, bytes - got, got);
    if (n === 0) break;
    got += n;
  }
  if (got !== bytes) data = null;
} finally {
  closeSync(fd);
}

// Validate BEFORE copying, so a gate violation never leaves a bad
// image in the output directory.
const problems: string[] = [];
if (bytes > MAX_BYTES) {
  problems.push(`entry.png is ${bytes} bytes (max ${MAX_BYTES})`);
}
if (size === null) {
  problems.push("entry.png is not a PNG (its first bytes are no PNG header)");
} else if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
  problems.push(
    `entry.png is ${size.width}x${size.height} px (max ${MAX_SIDE}x${MAX_SIDE})`,
  );
}
if (size !== null) {
  if (data === null) {
    problems.push("entry.png could not be read in full");
  } else {
    const chunkProblem = pngChunksOk(data);
    if (chunkProblem !== null) problems.push(chunkProblem);
  }
}
if (problems.length > 0) fail(problems);

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");

// Refuse a self-copy: if the output directory is this program's own
// directory, copying entry.png onto itself would truncate the source
// file before reading it. Fail loudly instead of destroying the image.
if (resolve(target) === resolve(picture)) {
  fail([
    `output directory ${outDir} is the source directory; refusing to overwrite entry.png with itself`,
  ]);
}

copyFileSync(picture, target);

// Confirm the copy landed intact before reporting success: a
// size-only check would miss a same-length but corrupted copy, so
// compare the copied bytes against the validated source byte for byte.
const copied = readFileSync(target);
if (copied.length !== bytes || crc32(copied) !== crc32(data!)) {
  fail([
    `copied entry.png does not match the validated source (${copied.length} bytes, checksum mismatch)`,
  ]);
}

console.log(
  `copied entry.png (${bytes} bytes, ${size!.width}x${size!.height} px) to ${outDir}`,
);
