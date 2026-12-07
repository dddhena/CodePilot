import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const WIDTH = 256;
const HEIGHT = 256;

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

// Create 256x256 RGBA image with dark rounded square and purple-blue accent mark
const raw = Buffer.alloc(HEIGHT * (1 + WIDTH * 4));
for (let y = 0; y < HEIGHT; y++) {
  const rowStart = y * (1 + WIDTH * 4);
  raw[rowStart] = 0; // PNG filter type 0
  for (let x = 0; x < WIDTH; x++) {
    const px = rowStart + 1 + x * 4;
    const nx = (x - WIDTH / 2) / (WIDTH / 2);
    const ny = (y - HEIGHT / 2) / (HEIGHT / 2);
    const t = (x + y) / (WIDTH + HEIGHT);

    // Rounded background gradient (#8b5cf6 -> #3b82f6) inside central emblem, dark slate outer
    const distBox = Math.max(Math.abs(nx), Math.abs(ny));
    const inIcon = distBox <= 0.86;
    const inInner = distBox <= 0.62;

    if (!inIcon) {
      raw[px] = 13;
      raw[px + 1] = 15;
      raw[px + 2] = 20;
      raw[px + 3] = 255;
    } else if (!inInner) {
      raw[px] = Math.round(139 * (1 - t) + 59 * t);
      raw[px + 1] = Math.round(92 * (1 - t) + 130 * t);
      raw[px + 2] = Math.round(246 * (1 - t) + 246 * t);
      raw[px + 3] = 255;
    } else {
      // Dark interior with bright diagonal chevron accent
      const chevron = Math.abs(ny - Math.abs(nx * 0.65) + 0.1) < 0.11 && Math.abs(nx) < 0.42;
      if (chevron) {
        raw[px] = 230;
        raw[px + 1] = 234;
        raw[px + 2] = 255;
        raw[px + 3] = 255;
      } else {
        raw[px] = 19;
        raw[px + 1] = 22;
        raw[px + 2] = 30;
        raw[px + 3] = 255;
      }
    }
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(WIDTH, 0);
ihdr.writeUInt32BE(HEIGHT, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const idat = zlib.deflateSync(raw);
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  makeChunk('IHDR', ihdr),
  makeChunk('IDAT', idat),
  makeChunk('IEND', Buffer.alloc(0)),
]);

const outPath = path.resolve('build/icon.png');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, png);
console.log('Generated', outPath, `(${png.length} bytes)`);
