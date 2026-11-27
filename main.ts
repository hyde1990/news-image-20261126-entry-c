import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = join(import.meta.dirname, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? join(import.meta.dirname, "output");
const OUT = join(OUT_DIR, "entry.png");

const buf = readFileSync(SRC);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_SIG)) throw new Error("not a PNG file");
if (buf.toString("ascii", 12, 16) !== "IHDR") throw new Error("missing IHDR chunk");
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
const bitDepth = buf[24];
const colourType = buf[25];
if (width !== 1024 || height !== 1024) throw new Error(`expected 1024x1024, got ${width}x${height}`);
if (bitDepth !== 8 || colourType !== 3) throw new Error(`expected 8-bit palette PNG, got bitDepth ${bitDepth} colourType ${colourType}`);
if (buf.length > 1024 * 1024) throw new Error(`entry.png over 1 MiB: ${buf.length} bytes`);

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, OUT);
const outBuf = readFileSync(OUT);
if (outBuf.length !== buf.length) throw new Error(`output size mismatch: ${outBuf.length} vs ${buf.length}`);
if (!outBuf.equals(buf)) throw new Error("output bytes differ from source entry.png");
if (!outBuf.subarray(0, 8).equals(PNG_SIG)) throw new Error("output is not a PNG file");
if (outBuf.toString("ascii", 12, 16) !== "IHDR") throw new Error("output missing IHDR chunk");
if (outBuf.readUInt32BE(16) !== 1024 || outBuf.readUInt32BE(20) !== 1024) throw new Error("output is not 1024x1024");

console.log(`OK: entry.png ${width}x${height} palette ${buf.length} bytes -> ${OUT}`);
