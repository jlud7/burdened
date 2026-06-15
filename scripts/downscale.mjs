/**
 * Downscales the art PNGs to a sane on-screen size (max edge 320px) so the game
 * ships small, fast-loading sprites instead of multi-megabyte originals. The game
 * never renders art larger than ~130px, so 320px is plenty for retina.
 *
 * Pure Node — no dependencies. Decodes/encodes 8-bit RGB and RGBA PNGs
 * (non-interlaced), which is everything the art pipeline produces. Alpha is
 * resampled premultiplied so transparent edges don't darken.
 *
 * Usage: npm run art:resize                 (every PNG larger than the cap)
 *        npm run art:resize -- hero mule     (specific ids)
 *
 * Also exported as `downscaleFile()` so the background-removal step can shrink
 * each sprite right after stripping it.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAX_EDGE = 320;

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// ---- CRC32 (for chunk checksums) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

// ---- decode: PNG -> { width, height, channels, data } (8-bit, non-interlaced) ----
function decodePNG(buf) {
  if (!buf.subarray(0, 8).equals(PNG_SIG)) throw new Error('not a PNG');
  let off = 8, width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (bitDepth !== 8 || interlace !== 0 || (colorType !== 2 && colorType !== 6))
    throw new Error(`unsupported PNG (bitDepth ${bitDepth}, colorType ${colorType}, interlace ${interlace})`);
  const channels = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);
  let p = 0;
  for (let y = 0; y < height; y++) {
    const f = raw[p++];
    for (let x = 0; x < stride; x++) {
      const v = raw[p++];
      const a = x >= channels ? out[y * stride + x - channels] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= channels && y > 0 ? out[(y - 1) * stride + x - channels] : 0;
      let r;
      switch (f) {
        case 0: r = v; break;
        case 1: r = v + a; break;
        case 2: r = v + b; break;
        case 3: r = v + ((a + b) >> 1); break;
        case 4: r = v + paeth(a, b, c); break;
        default: throw new Error(`bad filter ${f}`);
      }
      out[y * stride + x] = r & 0xff;
    }
  }
  return { width, height, channels, data: out };
}

// ---- area-average resize (premultiplied alpha for clean transparent edges) ----
function resize(src, sw, sh, channels, dw, dh) {
  const dst = Buffer.alloc(dw * dh * channels);
  const sx = sw / dw, sy = sh / dh;
  const hasA = channels === 4;
  for (let oy = 0; oy < dh; oy++) {
    const y0 = oy * sy, y1 = (oy + 1) * sy;
    const iy0 = Math.floor(y0), iy1 = Math.min(sh, Math.ceil(y1));
    for (let ox = 0; ox < dw; ox++) {
      const x0 = ox * sx, x1 = (ox + 1) * sx;
      const ix0 = Math.floor(x0), ix1 = Math.min(sw, Math.ceil(x1));
      let r = 0, g = 0, b = 0, a = 0, wsum = 0;
      for (let iy = iy0; iy < iy1; iy++) {
        const wy = Math.min(y1, iy + 1) - Math.max(y0, iy);
        for (let ix = ix0; ix < ix1; ix++) {
          const wx = Math.min(x1, ix + 1) - Math.max(x0, ix);
          const w = wx * wy;
          if (w <= 0) continue;
          const si = (iy * sw + ix) * channels;
          if (hasA) {
            const al = src[si + 3];
            const pa = (w * al) / 255; // premultiplied weight
            r += src[si] * pa; g += src[si + 1] * pa; b += src[si + 2] * pa;
            a += w * al;
          } else {
            r += src[si] * w; g += src[si + 1] * w; b += src[si + 2] * w;
          }
          wsum += w;
        }
      }
      const di = (oy * dw + ox) * channels;
      if (hasA) {
        const alpha = wsum ? a / wsum : 0;
        const pw = a / 255; // total premultiplied weight
        dst[di] = pw ? Math.round(r / pw) : 0;
        dst[di + 1] = pw ? Math.round(g / pw) : 0;
        dst[di + 2] = pw ? Math.round(b / pw) : 0;
        dst[di + 3] = Math.round(alpha);
      } else {
        dst[di] = Math.round(r / wsum);
        dst[di + 1] = Math.round(g / wsum);
        dst[di + 2] = Math.round(b / wsum);
      }
    }
  }
  return dst;
}

// ---- encode: pixels -> PNG (per-scanline filter pick for decent compression) ----
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}
function encodePNG(width, height, channels, data) {
  const colorType = channels === 4 ? 6 : 2;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = colorType; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const stride = width * channels;
  const filtered = Buffer.alloc(height * (stride + 1));
  const tryBuf = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    const prev = (y - 1) * stride;
    let best = null, bestScore = Infinity, bestType = 0;
    for (let ft = 0; ft < 5; ft++) {
      let score = 0;
      for (let x = 0; x < stride; x++) {
        const cur = data[row + x];
        const a = x >= channels ? data[row + x - channels] : 0;
        const b = y > 0 ? data[prev + x] : 0;
        const c = x >= channels && y > 0 ? data[prev + x - channels] : 0;
        let v;
        switch (ft) {
          case 0: v = cur; break;
          case 1: v = cur - a; break;
          case 2: v = cur - b; break;
          case 3: v = cur - ((a + b) >> 1); break;
          case 4: v = cur - paeth(a, b, c); break;
        }
        v &= 0xff;
        tryBuf[x] = v;
        score += v < 128 ? v : 256 - v; // sum of abs signed — proxy for compressibility
      }
      if (score < bestScore) { bestScore = score; bestType = ft; best = Buffer.from(tryBuf); }
    }
    filtered[y * (stride + 1)] = bestType;
    best.copy(filtered, y * (stride + 1) + 1);
  }
  const idat = deflateSync(filtered, { level: 9 });
  return Buffer.concat([PNG_SIG, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

/** Downscale one PNG file in place if its longest edge exceeds `maxEdge`.
 *  Returns the new [w,h] (or null if it was already small enough). */
export function downscaleFile(path, maxEdge = MAX_EDGE) {
  const { width, height, channels, data } = decodePNG(readFileSync(path));
  if (Math.max(width, height) <= maxEdge) return null;
  const scale = maxEdge / Math.max(width, height);
  const dw = Math.max(1, Math.round(width * scale));
  const dh = Math.max(1, Math.round(height * scale));
  const out = resize(data, width, height, channels, dw, dh);
  writeFileSync(path, encodePNG(dw, dh, channels, out));
  return [dw, dh];
}

// ---- CLI ----
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const artDir = resolve(root, 'public/art');
  const only = process.argv.slice(2);
  const files = readdirSync(artDir)
    .filter((f) => f.endsWith('.png'))
    .filter((f) => (only.length ? only.includes(f.replace(/\.png$/, '')) : true));
  let resized = 0, skipped = 0, saved = 0;
  for (const f of files) {
    const path = resolve(artDir, f);
    const before = readFileSync(path).length;
    try {
      const r = downscaleFile(path);
      if (r) { resized++; saved += before - readFileSync(path).length; console.log(`↓ ${f} → ${r[0]}×${r[1]}`); }
      else skipped++;
    } catch (e) {
      console.log(`✗ ${f} — ${e.message}`);
    }
  }
  console.log(`\n${resized} resized, ${skipped} already ≤${MAX_EDGE}px. Saved ${(saved / 1024 / 1024).toFixed(1)} MB.`);
}
