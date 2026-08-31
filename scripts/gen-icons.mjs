import fs from "node:fs";
import zlib from "node:zlib";

// Generates real, correctly-sized PNG app icons with no external dependencies.
// Draws a rounded green tile with a simple white shield + check mark, matching
// the app's brand. Produces 192, 512, and an Apple touch icon (180).

const ACCENT = [0x22, 0xb8, 0x69]; // brand green
const ACCENT_DK = [0x0c, 0x21, 0x1a]; // deep background
const WHITE = [0xff, 0xff, 0xff];

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function drawIcon(size) {
  // RGBA buffer
  const px = new Uint8Array(size * size * 4);
  const r = size * 0.22; // corner radius
  const cx = size / 2;

  const inRounded = (x, y) => {
    // rounded-rect mask
    const minX = 0,
      minY = 0,
      maxX = size,
      maxY = size;
    const nx = Math.max(minX + r - x, x - (maxX - r), 0);
    const ny = Math.max(minY + r - y, y - (maxY - r), 0);
    return nx * nx + ny * ny <= r * r;
  };

  // Shield geometry (centered)
  const sw = size * 0.42; // shield width
  const shTop = size * 0.24;
  const shBot = size * 0.78;
  const shLeft = cx - sw / 2;
  const shRight = cx + sw / 2;

  const inShield = (x, y) => {
    if (y < shTop || y > shBot) return false;
    // taper to a point at the bottom third
    const midY = shTop + (shBot - shTop) * 0.55;
    let halfW;
    if (y <= midY) {
      halfW = sw / 2;
    } else {
      const t = (y - midY) / (shBot - midY);
      halfW = (sw / 2) * (1 - t);
    }
    return x >= cx - halfW && x <= cx + halfW && x >= shLeft && x <= shRight;
  };

  // Check mark inside the shield
  const inCheck = (x, y) => {
    const t = size * 0.045; // stroke thickness
    // two segments of a check: (a) short down-right, (b) long up-right
    const p1 = { x: cx - size * 0.11, y: size * 0.47 };
    const p2 = { x: cx - size * 0.02, y: size * 0.56 };
    const p3 = { x: cx + size * 0.15, y: size * 0.37 };
    return distToSeg(x, y, p1, p2) <= t || distToSeg(x, y, p2, p3) <= t;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      if (!inRounded(x + 0.5, y + 0.5)) {
        px[i] = px[i + 1] = px[i + 2] = px[i + 3] = 0; // transparent outside
        continue;
      }
      // vertical gradient background
      const t = y / size;
      let col = [
        lerp(ACCENT[0], ACCENT_DK[0], t),
        lerp(ACCENT[1], ACCENT_DK[1], t),
        lerp(ACCENT[2], ACCENT_DK[2], t),
      ];
      if (inShield(x + 0.5, y + 0.5)) {
        col = [WHITE[0], WHITE[1], WHITE[2]];
      }
      if (inCheck(x + 0.5, y + 0.5)) {
        col = [ACCENT[0], ACCENT[1], ACCENT[2]];
      }
      px[i] = col[0];
      px[i + 1] = col[1];
      px[i + 2] = col[2];
      px[i + 3] = 255;
    }
  }
  return px;
}

function distToSeg(px, py, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - a.x) * dx + (py - a.y) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = a.x + t * dx;
  const cy = a.y + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// --- Minimal PNG encoder (RGBA, no filtering) ---
function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(rgba, size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  // raw scanlines with filter byte 0
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(rgba.buffer, y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function write(path, size) {
  const rgba = drawIcon(size);
  fs.writeFileSync(path, encodePng(rgba, size));
  console.log("wrote", path, `${size}x${size}`);
}

fs.mkdirSync("public/icons", { recursive: true });
write("public/icons/icon-192.png", 192);
write("public/icons/icon-512.png", 512);
write("public/icons/apple-touch-icon.png", 180);
