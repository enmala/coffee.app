import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, test } from 'vitest';

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function readPngMetadata(path) {
  const png = readFileSync(path);
  expect(png.subarray(0, 8)).toEqual(PNG_SIGNATURE);

  const imageDataChunks = [];
  let width = 0;
  let height = 0;
  let colorType = 0;
  let bitDepth = 0;
  let offset = 8;

  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const data = png.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    }

    if (type === 'IDAT') {
      imageDataChunks.push(data);
    }

    if (type === 'IEND') {
      break;
    }

    offset += length + 12;
  }

  expect({ bitDepth, colorType }).toEqual({ bitDepth: 8, colorType: 6 });

  const firstScanline = inflateSync(Buffer.concat(imageDataChunks));
  expect(firstScanline[0]).toBeLessThanOrEqual(4);

  return {
    width,
    height,
    corner: [
      firstScanline[1],
      firstScanline[2],
      firstScanline[3],
      firstScanline[4],
    ],
  };
}

describe('PWA splash screen branding', () => {
  test.each([
    ['public/pwa-192x192.png', 192],
    ['public/pwa-512x512.png', 512],
  ])('%s blends into the splash background', (path, size) => {
    const icon = readPngMetadata(path);
    const twaManifest = JSON.parse(readFileSync('twa-manifest.json', 'utf8'));

    expect(icon.width).toBe(size);
    expect(icon.height).toBe(size);
    expect(icon.corner).toEqual([2, 6, 23, 255]);
    expect(twaManifest.backgroundColor.toLowerCase()).toBe('#020617');
  });
});
