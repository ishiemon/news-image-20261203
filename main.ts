// news-image-20261203 entry: writes the prepared news image to the output dir
// The image (entry.png.b64) sums up Thursday 3 December 2026 as a newspaper
// front page: 41 stories, the Kyiv shopping-centre strike as the lead, 12 more
// cards (Nepal, WMO El Nino, Hormuz, Israel, Riyadh, Germany-Russia, Tatarstan,
// Nvidia, Gaza, US Congress, Queensland, Turkiye) and 28 briefs, every item
// with a source and a certainty label, plus a DATE CHECK box.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const b64 = readFileSync(join(here, "entry.png.b64"), "utf8").trim();
const bytes = Buffer.from(b64, "base64");
// sanity check: the decoded bytes must really be a PNG before writing
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!PNG_MAGIC.every((b, i) => bytes[i] === b)) {
  throw new Error("entry.png.b64 does not decode to a PNG");
}
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), bytes);
console.log(`wrote ${join(outDir, "entry.png")} (${bytes.length} bytes)`);
