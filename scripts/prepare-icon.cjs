const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const assetsDirectory = path.join(__dirname, "../assets");
const pngPath = path.join(assetsDirectory, "favicon.png");
const icoPath = path.join(assetsDirectory, "favicon.ico");

async function main() {
  if (!fs.existsSync(pngPath)) {
    throw new Error(`Missing app icon: ${pngPath}`);
  }

  // Electron Builder requires Windows icons to be at least 256×256.
  const png = await sharp(pngPath)
    .resize(256, 256, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: "lanczos3"
    })
    .png()
    .toBuffer();

  const metadata = await sharp(png).metadata();
  if (metadata.width !== 256 || metadata.height !== 256) {
    throw new Error(`Icon generation returned ${metadata.width}x${metadata.height}, expected 256x256.`);
  }

  // Windows Vista and newer support PNG-compressed image data inside an ICO entry.
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon resource type
  header.writeUInt16LE(1, 4); // image count
  header.writeUInt8(0, 6); // 0 represents 256 pixels
  header.writeUInt8(0, 7);
  header.writeUInt8(0, 8); // palette colors
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // color planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);

  fs.writeFileSync(icoPath, Buffer.concat([header, png]));
  console.log(`Prepared 256x256 Windows icon: ${icoPath}`);
}

main().catch(error => {
  console.error("Could not prepare the Windows icon:", error);
  process.exitCode = 1;
});
