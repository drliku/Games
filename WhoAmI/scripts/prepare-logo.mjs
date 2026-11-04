// Makes the logo's white background transparent and splits out the brain mark.
// Input: public/brand/logo-original.png → public/brand/logo.png, public/brand/mark.png
import sharp from "sharp";

const src = "public/brand/logo-original.png";
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

// Fade near-white pixels to transparent (soft edge keeps anti-aliasing smooth).
for (let i = 0; i < data.length; i += 4) {
  const min = Math.min(data[i], data[i + 1], data[i + 2]);
  if (min > 235) {
    const t = (min - 235) / 20; // 0 at 235, 1 at 255
    data[i + 3] = Math.round(data[i + 3] * (1 - Math.min(1, t)));
  }
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
  .trim()
  .png()
  .toFile("public/brand/logo.png");

// The brain mark is the square on the right-hand side of the logo.
const markLeft = Math.round(info.width * 0.725);
const raw = { width: info.width, height: info.height, channels: info.channels };
// sharp applies trim before extract in one pipeline, so crop first, then trim.
const cropped = await sharp(data, { raw })
  .extract({ left: markLeft, top: 0, width: info.width - markLeft, height: info.height })
  .png()
  .toBuffer();
await sharp(cropped).trim().png().toFile("public/brand/mark.png");

const meta = await sharp("public/brand/logo.png").metadata();
const mark = await sharp("public/brand/mark.png").metadata();
console.log(`logo ${meta.width}x${meta.height}, mark ${mark.width}x${mark.height}`);
