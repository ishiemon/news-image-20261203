// news-image-20261203 entry: writes the prepared news image to the output dir
// The image (entry.png.b64) sums up Thursday 3 December 2026 as a newspaper
// front page: 41 stories, the Kyiv shopping-centre strike as the lead, 12 more
// cards (Nepal, WMO El Nino, Hormuz, Israel, Riyadh, Germany-Russia, Tatarstan,
// Nvidia, Gaza, US Congress, Queensland, Turkiye) and 28 briefs, every item
// with a source and a certainty label, plus a DATE CHECK box.
import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Decode the stored base64 payload strictly: reject anything that is not
// clean base64 (after removing whitespace) so a corrupted entry.png.b64
// fails loudly here instead of writing a truncated image.
function decodePayload(raw: string): Buffer {
  const b64 = raw.replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64) || b64.length % 4 !== 0) {
    throw new Error("entry.png.b64 is not well-formed base64");
  }
  const bytes = Buffer.from(b64, "base64");
  // Round-trip guard: re-encoding must reproduce the payload exactly,
  // which catches silent decoder drops of invalid characters.
  if (bytes.toString("base64").replace(/=+$/, "") !== b64.replace(/=+$/, "")) {
    throw new Error("entry.png.b64 does not decode losslessly");
  }
  return bytes;
}

// Sanity checks on the decoded image: it must really be a PNG, and its
// IHDR header must report the expected 1024x1024 canvas of this entry.
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
function checkPng(bytes: Buffer): void {
  if (bytes.length < 24 || !PNG_MAGIC.every((b, i) => bytes[i] === b)) {
    throw new Error("entry.png.b64 does not decode to a PNG");
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
  }
}

const bytes = decodePayload(readFileSync(join(here, "entry.png.b64"), "utf8"));
checkPng(bytes);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
// Write via a temporary sibling file and rename into place, so a reader
// never observes a half-written entry.png; the bytes are unchanged.
const outPath = join(outDir, "entry.png");
const tmpPath = join(outDir, ".entry.png.tmp");
writeFileSync(tmpPath, bytes);
renameSync(tmpPath, outPath);
console.log(`wrote ${outPath} (${bytes.length} bytes)`);
